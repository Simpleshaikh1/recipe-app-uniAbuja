const sendEmail = require('./sendEmail');

const sendResetPassswordEmail = async ({ email, token }) => {
  // CLIENT_URL is the frontend that hosts the reset page. Without one, email the bare token.
  const clientUrl = process.env.CLIENT_URL;
  const resetURL = `${clientUrl}/user/reset-password?token=${token}&email=${encodeURIComponent(email)}`;
  const message = clientUrl
    ? `<p>Please reset password by clicking on the following link : 
  <a href="${resetURL}">Reset Password</a></p>`
    : `<p>Use this token to reset your password: ${token}</p>`;

  return sendEmail({
    to: email,
    subject: 'Reset Password',
    html: `<h4>Hello, ${email}</h4>
   ${message}
   `,
  });
};

module.exports = sendResetPassswordEmail;
