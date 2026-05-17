const supabase = require('../config/supabase');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Helper to generate tokens
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '24h' });
};

// SIGNUP LOGIC
exports.signup = async (req, res) => {
    const { email, password, role, username, phone, emp_id, vehicle_number } = req.body;
    
    try {
        // 1. Specific business rule for Drivers
        if (role === 'driver') {
            if (String(emp_id) !== process.env.DRIVER_EMP_ID) {
                return res.status(403).json({ error: 'Invalid Employee Credentials' });
            }
            if (!vehicle_number) {
                return res.status(400).json({ error: 'Vehicle identification required' });
            }
        }

        // 2. Check if user already exists
        const { data: existing } = await supabase.from('users').select('email').eq('email', email).single();
        if (existing) return res.status(400).json({ error: 'Identity already exists in network' });

        // 3. Hash password (Professional Security Standard)
        const hashedPassword = await bcrypt.hash(password, 10);

        // 4. Insert into Supabase
        const { data, error } = await supabase
            .from('users')
            .insert([{ 
                email, 
                password: hashedPassword, 
                role, 
                username, 
                phone, 
                vehicle_number 
            }])
            .select()
            .single();

        if (error) throw error;

        const token = generateToken(data.id, data.role);
        res.status(201).json({ token, user: data });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// LOGIN LOGIC
exports.login = async (req, res) => {
    const { email, password } = req.body;
    
    try {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .single();
        
        if (error || !data) return res.status(401).json({ error: 'Invalid access credentials' });

        // Verify hashed password
        const isMatch = await bcrypt.compare(password, data.password);
        if (!isMatch) return res.status(401).json({ error: 'Invalid access credentials' });

        const token = generateToken(data.id, data.role);
        res.json({ token, user: data });

    } catch (err) {
        res.status(500).json({ error: 'Authentication server fault' });
    }
};