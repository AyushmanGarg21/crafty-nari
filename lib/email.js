/**
 * Sends a verification code via Email to the specified address.
 * If Resend API key is not configured, logs the code to the console.
 * @param {string} email - Target email address
 * @param {string} code - The 6-digit OTP code
 */
export async function sendOtpEmail(email, code) {
  const apiKey = process.env.RESEND_API_KEY;

  if (apiKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          from: 'Crafty Nari <onboarding@resend.dev>', // Resend sandbox default sender address
          to: email,
          subject: 'Crafty Nari Verification Code',
          html: `
            <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; border: 1px solid #f0f0f0; border-radius: 12px; padding: 2rem;">
              <h2 style="color: #ec4899; text-align: center; font-family: Georgia, serif;">Crafty Nari</h2>
              <p style="font-size: 1rem; color: #1f2937;">Hello!</p>
              <p style="font-size: 1rem; color: #4b5563; line-height: 1.5;">
                Use the following 6-digit verification code to log in to your Crafty Nari account. This code is valid for 5 minutes.
              </p>
              <div style="background-color: #fdf2f8; border: 1px dashed #ec4899; border-radius: 8px; padding: 1rem; text-align: center; margin: 1.5rem 0; font-size: 1.5rem; font-weight: bold; letter-spacing: 4px; color: #ec4899;">
                ${code}
              </div>
              <p style="font-size: 0.82rem; color: #9ca3af; text-align: center;">
                If you did not request this, please ignore this email.
              </p>
            </div>
          `
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Resend API returned an error');
      console.log(`[Resend] Verification email successfully sent to ${email}`);
      return { success: true, method: 'resend' };
    } catch (error) {
      console.error(`[Resend Error] Failed to send email to ${email}:`, error);
      console.log(`\n-----------------------------------------`);
      console.log(`[EMAIL OTP Fallback] Code for ${email}: ${code}`);
      console.log(`-----------------------------------------\n`);
      return { success: false, error: error.message, fallbackCode: code };
    }
  } else {
    // Development fallback console printout
    console.log(`\n-----------------------------------------`);
    console.log(`[EMAIL OTP DEV LOG] Code for ${email}: ${code}`);
    console.log(`-----------------------------------------\n`);
    return { success: true, method: 'console', code };
  }
}
