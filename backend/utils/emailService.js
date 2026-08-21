const nodemailer = require('nodemailer');

const createTransporter = () => {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    if (process.env.EMAIL_HOST && process.env.EMAIL_HOST.includes('gmail')) {
      return nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
    }

    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_PORT == 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return null;
};

/**
 * Send email notification on task creation
 */
const sendTaskCreatedEmail = async (userEmail, userName, task) => {
  const transporter = createTransporter();
  const subject = `[TaskFlow] New Task Created: ${task.title}`;
  const text = `Hi ${userName},\n\nYour task "${task.title}" has been successfully created.\nStatus: ${task.status}\nPriority: ${task.priority}\nDue Date: ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}\n\nBest regards,\nTaskFlow Team`;

  if (!transporter) {
    console.log(`[Email Service (Log Mode)] Task Created Email to ${userEmail}:\nSubject: ${subject}\n${text}`);
    return;
  }

  try {
    const fromAddress = process.env.EMAIL_FROM || `"TaskFlow App" <${process.env.EMAIL_USER}>`;
    await transporter.sendMail({
      from: fromAddress,
      to: userEmail,
      subject,
      text,
    });
    console.log(`Task creation email sent successfully to ${userEmail}`);
  } catch (error) {
    console.error('Failed to send task creation email:', error.message);
  }
};

/**
 * Send email notification on task completion
 */
const sendTaskCompletedEmail = async (userEmail, userName, task) => {
  const transporter = createTransporter();
  const subject = `[TaskFlow] Task Completed: ${task.title}`;
  const text = `Hi ${userName},\n\nGreat job! Your task "${task.title}" has been marked as DONE 🎉.\n\nBest regards,\nTaskFlow Team`;

  if (!transporter) {
    console.log(`[Email Service (Log Mode)] Task Completed Email to ${userEmail}:\nSubject: ${subject}\n${text}`);
    return;
  }

  try {
    const fromAddress = process.env.EMAIL_FROM || `"TaskFlow App" <${process.env.EMAIL_USER}>`;
    await transporter.sendMail({
      from: fromAddress,
      to: userEmail,
      subject,
      text,
    });
    console.log(`Task completion email sent successfully to ${userEmail}`);
  } catch (error) {
    console.error('Failed to send task completion email:', error.message);
  }
};

module.exports = { sendTaskCreatedEmail, sendTaskCompletedEmail };
