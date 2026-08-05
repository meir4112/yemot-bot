require('dotenv').config();
const express = require('express');
const { OpenAI } = require('openai');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.all('/chat', async (req, res) => {
    // קבלת הטקסט מימות המשיח
    const userText = req.query.Text || req.body.Text;

    if (!userText) {
        return res.send("id_list_message=t-לא התקבל קלט קולי&go_to_folder=current");
    }

    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: userText }],
        });

        const replyText = completion.choices[0].message.content;

        // ניקוי סימנים מיוחדים וירידות שורה להקראה נקייה בטלפון
        const cleanReply = replyText.replace(/[*_#]/g, '');
        const cleanResponse = cleanReply.replace(/[\r\n]+/g, ' ');

        // מחזיר את התשובה עם אפשרות לקטיעה על ידי מקש 1 והעברה להקלטת השאלה הבאה
        const responseText = 
          `read=t-${cleanResponse}=val_1,yes,1,1,7,בקרות,TAP,no,0,sec_10` +
          `&read=t-דבר לאחר הצליל=record_file,no,1,1,7,בקרות,VOICE,no,5,sec_10`;

        res.send(responseText);

    } catch (error) {
        console.error("Error:", error);
        res.send("id_list_message=t-ארעה שגיאה בעיבוד הבקשה");
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});