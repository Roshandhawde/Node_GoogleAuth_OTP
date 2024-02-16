export const generateOtp = () => {
  try {
    let digits = "0123456789";
    let otp = "";
    for (let i = 0; i < 6; i++) {
      otp += digits[Math.floor(Math.random() * 10)];
    }

    //   const whatsappRes = await sendTowhatsapp(customerphone, otp);
    //   console.log(59, whatsappRes);

    //   if (customerEmail) {
    //     const emailRes = await sendToEmail(customerEmail, otp, customerName);
    //     console.log(63, emailRes);
    //   }
    return otp;
  } catch (error) {
    console.log(error);
    return error;
  }
};
