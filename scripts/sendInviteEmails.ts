import nodemailer from "nodemailer";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASS,
    },
});

async function sendInviteEmail(user: { name: string; email: string }) {
    const link = "https://next-dating-app.vercel.app/login";
    const userName = user.name || "there";

    const htmlContent = `
    <div style="background:#f8fafc; padding:40px 20px; font-family:Arial, Helvetica, sans-serif;">
      <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:12px; padding:40px; box-shadow:0 2px 8px rgba(0,0,0,0.05); color:#333333;">
        
        <h1 style="margin:0 0 24px; font-size:30px; color:#111827;">
          Hi ${userName} 👋
        </h1>

        <p style="font-size:18px; line-height:1.8; margin-bottom:20px;">
          You're just one step away from completing your LoveFinder profile.
        </p>

        <p style="font-size:18px; line-height:1.8; margin-bottom:20px;">
          We know life gets busy, so if you got interrupted, that's completely okay. Your progress is safely saved and waiting for you.
        </p>

        <p style="font-size:18px; line-height:1.8; margin-bottom:30px;">
          Whenever you're ready, click below to continue where you left off.
        </p>

        <div style="text-align:center; margin:35px 0;">
          <a href="${link}" style="display:inline-block; background:#f97316; color:#ffffff; text-decoration:none; padding:16px 32px; border-radius:8px; font-size:18px; font-weight:600;">
            Complete Your Profile
          </a>
        </div>

        <p style="font-size:18px; line-height:1.8; margin-bottom:20px;">
          If you run into any issues or have any questions, simply reply to this email. We'll be happy to help.
        </p>

        <p style="font-size:18px; line-height:1.8; margin-top:30px;">
          Warm regards,<br />
          <strong>LoveFinder Team</strong>
        </p>

        <hr style="border:none; border-top:1px solid #e5e7eb; margin:30px 0;" />

        <p style="text-align:center; color:#6b7280; font-size:14px;">
          We look forward to seeing you on LoveFinder ❤️
        </p>
      </div>
    </div>
  `;

    return transporter.sendMail({
        from: `"Love Finder" <${process.env.GMAIL_USER}>`,
        to: user.email,
        subject: "You're almost there ❤️",
        html: htmlContent,
    });
}

async function run() {
    try {
        // only users who haven't completed profile
        const users = await prisma.user.findMany({
            where: {
                profileComplete: false,
                NOT: {
                    email: {
                        in: ['admin@gmail.com', 'test@gmail.com', 'guest@gmail.com']
                    }
                },
            },
            select: {
                name: true,
                email: true,
            },
        });

        console.log(`Found ${users.length} users`);

        for (const user of users) {
            try {
                console.log(`Sending to ${user.email}`);

                console.log(user.name, user.email)
                // await sendInviteEmail(user as { name: string; email: string });

                await sendInviteEmail(user as { name: string; email: string });

                console.log(`Sent ✔ ${user.email}`);

                // small delay to avoid Gmail rate limit
                await new Promise((r) => setTimeout(r, 800));
            } catch (err) {
                console.log(`Failed ❌ ${user.email}`, err);
            }
        }

        console.log("All done 🎉");
    } catch (err) {
        console.error("Script failed:", err);
    } finally {
        await prisma.$disconnect();
    }
}

run();