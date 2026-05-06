1. C端结算页违背了 Server Actions 规范 ：目前 src/app/(client)/checkout/page.tsx 提交订单时，仍然使用的是传统的 fetch('/api/orders') 调用 API 路由。根据本项目定下的 App Router 最佳实践，这部分应该重构为 Server Actions，以消除不必要的 HTTP 接口层开销。
