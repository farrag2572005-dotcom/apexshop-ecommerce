const nodemailer = require('nodemailer');

const createTransporter = () => nodemailer.createTransport({
  host: process.env.SMTP_HOST || '127.0.0.1',
  port: Number(process.env.SMTP_PORT || 1025),
  secure: process.env.SMTP_SECURE === 'true',
  auth: process.env.SMTP_USER ? {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS || ''
  } : undefined,
  tls: { rejectUnauthorized: false }
});

const formatPrice = (amount) => new Intl.NumberFormat('ar-EG', {
  style: 'currency',
  currency: 'EGP'
}).format(amount);

exports.sendOrderConfirmation = async (order) => {
  const transporter = createTransporter();
  const itemRows = order.items.map((item) => `
    <tr>
      <td style="padding:12px;border-bottom:1px solid #e5e7eb;text-align:right">${item.name}</td>
      <td style="padding:12px;border-bottom:1px solid #e5e7eb;text-align:center">${item.quantity}</td>
      <td style="padding:12px;border-bottom:1px solid #e5e7eb;text-align:left">${formatPrice(item.subtotal)}</td>
    </tr>`).join('');

  return transporter.sendMail({
    from: process.env.MAIL_FROM || 'ApexShop <orders@apexshop.local>',
    to: order.customer.email,
    subject: `تأكيد الطلب #${order._id} - ApexShop`,
    text: `مرحباً ${order.customer.fullName}\nتم تأكيد استلام طلبك رقم ${order._id}.\nالإجمالي: ${formatPrice(order.totalAmount)}\nسيتواصل معك فريق المتجر قريباً لتأكيد التوصيل.`,
    html: `
      <div dir="rtl" style="font-family:Arial,sans-serif;background:#f8fafc;padding:24px;color:#1e293b">
        <div style="max-width:620px;margin:auto;background:#fff;border-radius:12px;padding:28px;border:1px solid #e2e8f0">
          <h1 style="margin:0 0 12px;color:#4f46e5">تم تأكيد طلبك بنجاح</h1>
          <p>مرحباً <strong>${order.customer.fullName}</strong>،</p>
          <p>تم استلام طلبك رقم <strong>#${order._id}</strong> بنجاح.</p>
          <table style="width:100%;border-collapse:collapse;margin-top:20px" dir="rtl">
            <thead>
              <tr style="background:#eef2ff">
                <th style="padding:12px;text-align:right">المنتج</th>
                <th style="padding:12px;text-align:center">الكمية</th>
                <th style="padding:12px;text-align:left">الإجمالي</th>
              </tr>
            </thead>
            <tbody>${itemRows}</tbody>
          </table>
          <p style="font-size:18px;text-align:left;margin-top:20px"><strong>الإجمالي: ${formatPrice(order.totalAmount)}</strong></p>
          <p style="background:#eef2ff;padding:14px;border-radius:8px">سيتواصل معك فريق المتجر قريباً لتأكيد عنوان التوصيل ومواعيد الاستلام.</p>
          <p style="color:#64748b;font-size:13px">ApexShop - فريق خدمة العملاء</p>
        </div>
      </div>`
  });
};
