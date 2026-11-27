import {
  VERIFICATION_EMAIL_TEMPLATE,
  PASSWORD_RESET_REQUEST_TEMPLATE,
  PASSWORD_RESET_SUCCESS_TEMPLATE,
} from "./emailTemplates.js";
import { mailTrapClient, sender } from "../utils/mail.config.js"

export const sendVerificationEmail = async (email, verificationToken) => {
  try{
    if (!process.env.MAILTRAP_API_TOKEN) {
    throw new Error("MAILTRAP_API_TOKEN is missing from environment variables")
  }

  return mailTrapClient.send({
    from: sender,
    to: [{ email }],
    subject: "Verify your email",
    html: VERIFICATION_EMAIL_TEMPLATE.replace("{verificationCode}", verificationToken)
  })
}catch(error){
    console.error("Error sending verification", error);
    throw new Error(`Error sending verification email: ${error}`)
}
}

export const sendWelcomeEmail = async (email, name)=>{
    try{
       const response =  await mailTrapClient.send({
          from: sender,
          to: [{ email }],
          template_uuid: "2df15dee-ef31-4923-80c6-a2cf1f552f32",
          template_variables: {
            name: name || email,
          },
        });

        return response;
    }catch(error){
        console.error("Error sending welcome email:", error)

        throw new Error(`Error sending welcome email: ${error}`)
    }
}

export const sendPasswordResetEmail = async (email, resetURL) => {
   try {
     if (!process.env.MAILTRAP_API_TOKEN) {
       throw new Error(
         "MAILTRAP_API_TOKEN is missing from environment variables",
       );
     }

     return mailTrapClient.send({
       from: sender,
       to: [{ email }],
       subject: "Reset your password",
       html: PASSWORD_RESET_REQUEST_TEMPLATE.replace(
         "{resetURL}",
         resetURL,
       ),
     });
   } catch (error) {
     console.error("Error reseting password", error);
     throw new Error(`Error reseting password: ${error}`);
   }
}

export const sendPasswordResetSuccessEmail = async (email) => {
   if (!process.env.MAILTRAP_API_TOKEN) {
     throw new Error("MAILTRAP_API_TOKEN is missing from environment variables")
   }

   return mailTrapClient.send({
     from: sender,
     to: [{ email }],
     subject: "Password reset successful",
     html: PASSWORD_RESET_SUCCESS_TEMPLATE
   })
}