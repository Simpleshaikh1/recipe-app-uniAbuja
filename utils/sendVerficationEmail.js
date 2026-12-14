const sendEmail = require('./sendEmail');

const sendVerificationEmail = async ({ to, OTP }) => {
  return sendEmail({
    to,
    subject: 'Complete your registration',
    html: `<h4>Hello, ${to}</h4>
    <p>Please confirm your email with this code: ${OTP}</p>
    <p>It expires in 10 minutes.</p>
    `,
  });
};

module.exports = sendVerificationEmail;
