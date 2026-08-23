export const mailConfig = {
  user: (process.env.SMTP_USER || 'charanundella0907@gmail.com').trim(),
  pass: (process.env.SMTP_PASS || 'olzs pyrl ahfa liaq').trim().replace(/\s+/g, ''),
  fromName: process.env.SMTP_FROM_NAME || 'Smart Research Hub',
  fromEmail: process.env.SMTP_FROM_EMAIL || 'charanundella0907@gmail.com',
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
};
