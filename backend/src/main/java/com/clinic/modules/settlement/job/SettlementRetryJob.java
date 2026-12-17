package com.clinic.modules.settlement.job;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.clinic.modules.common.Views;
import com.clinic.modules.settlement.entity.RetryTask;
import com.clinic.modules.settlement.entity.SettleOrder;
import com.clinic.modules.settlement.mapper.RetryTaskMapper;
import com.clinic.modules.settlement.service.SettlementService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class SettlementRetryJob {

    private static final Logger log = LoggerFactory.getLogger(SettlementRetryJob.class);

    private final RetryTaskMapper retryTaskMapper;
    private final SettlementService settlementService;

    public SettlementRetryJob(RetryTaskMapper retryTaskMapper, SettlementService settlementService) {
        this.retryTaskMapper = retryTaskMapper;
        this.settlementService = settlementService;
    }

    @Scheduled(fixedDelay = 30_000, initialDelay = 15_000)
    public void run() {
        List<RetryTask> tasks = retryTaskMapper.selectList(new LambdaQueryWrapper<RetryTask>()
                .eq(RetryTask::getStatus, "PENDING")
                .le(RetryTask::getNextRetryAt, LocalDateTime.now())
                .orderByAsc(RetryTask::getNextRetryAt)
                .last("LIMIT 10"));
        for (RetryTask task : tasks) {
            task.setStatus("RUNNING");
            retryTaskMapper.updateById(task);
            try {
                SettleOrder order = settlementService.require(task.getSettleId());
                if ("SUCCESS".equals(order.getStatus()) || "REVERSED".equals(order.getStatus())
                        || "FAILED".equals(order.getStatus())) {
                    finish(task);
                    continue;
                }
                Views.Settle view = "INSURANCE_QUERY".equals(task.getTaskType())
                        ? settlementService.query(task.getSettleId())
                        : settlementService.confirm(task.getSettleId());
                if ("SUCCESS".equals(view.status()) || "FAILED".equals(view.status())
                        || "REVERSED".equals(view.status())) {
                    finish(task);
                } else {
                    reschedule(task, view.status());
                }
            } catch (Exception ex) {
                log.warn("补偿任务 {} 执行失败: {}", task.getId(), ex.getMessage());
                reschedule(task, ex.getMessage());
            }
        }
    }

    private void finish(RetryTask task) {
        task.setStatus("DONE");
        task.setLastError(null);
        retryTaskMapper.updateById(task);
    }

    private void reschedule(RetryTask task, String reason) {
        int count = (task.getRetryCount() == null ? 0 : task.getRetryCount()) + 1;
        task.setRetryCount(count);
        task.setLastError(reason == null ? "未知错误" : reason.substring(0, Math.min(255, reason.length())));
        if (count >= (task.getMaxRetry() == null ? 8 : task.getMaxRetry())) {
            task.setStatus("FAILED");
        } else {
            task.setStatus("PENDING");
            long minutes = Math.min(30, 1L << Math.min(count, 5));
            task.setNextRetryAt(LocalDateTime.now().plusMinutes(minutes));
        }
        retryTaskMapper.updateById(task);
    }
}
