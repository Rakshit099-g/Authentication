const nodemailer = require("nodemailer")
const config = require("../config/config")

const transporter = nodemailer.createTransport({
    service:'gmail',
    auth:{
        type:'oAuth2',
        user:config.GOOGLE_USER,
        clientId:config.GOOGLE_CLIENT_ID,
        clientSecret:config.GOOGLE_CLIENT_SECRET,
        refreshToken:config.GOOGLE_REFRESH_TOKEN
    }
})

//verify the connection configuration
transporter.verify((error,success)=>{
    if(error){
        console.log('Error connecting to email server',error);
    }else{
        console.log('server is ready to send messages');
    }
});

const sendEmail = async (to, subject, html) => {
    try {
        const info = await transporter.sendMail({
            from: `Your Name <${config.GOOGLE_USER}>`,
            to: to,
            subject: subject,
            html: html
    })
    console.log('Message sent: %s',info.messageId)
    console.log('Preview URL: %s',nodemailer.getTestMessageUrl(info))
    }catch(err){
        console.error('Error sending email:',err)
    }
}
module.exports = sendEmail