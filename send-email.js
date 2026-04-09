const axios = require('axios');

module.exports = async (req, res) => {
    // Only allow POST requests
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { to, subject, body, fromEmail, fromName, apiKey } = req.body;

    // Validate input
    if (!to || !subject || !body || !fromEmail || !apiKey) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const emailData = {
        personalizations: [{
            to: [{ email: to }],
            subject: subject
        }],
        from: {
            email: fromEmail,
            name: fromName || 'Sender'
        },
        content: [{
            type: "text/plain",
            value: body
        }]
    };

    try {
        const response = await axios.post('https://api.sendgrid.com/v3/mail/send', emailData, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });

        res.json({ success: true, message: `Email sent to ${to}` });
    } catch (error) {
        console.error('SendGrid Error:', error.response?.data || error.message);
        res.status(error.response?.status || 500).json({
            error: error.response?.data?.errors?.[0]?.message || error.message
        });
    }
};