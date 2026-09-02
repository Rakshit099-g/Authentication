module.exports.generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

module.exports.getOtpHtml = (otp)=>{
    return `<h2>Email Verification</h2>
                <p>Your OTP is:</p>
                <h1>${otp}</h1>
                <p>This OTP is valid for 5 minutes.</p>
            `
}