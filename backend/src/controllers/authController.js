import pool from '../config/db.js';
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export async function registeruser(req,res){
    try{
        const {name,email,password}=req.body ?? {};
        if(
            typeof name !=='string' || name.trim() === '' ||
            typeof email !=='string' || email.trim() === '' ||
            typeof password !=='string' || password.trim() === '' 
        ){
            return res.status(400).json({
                message:'Invalid input-Missing field'
            })

        }
        if (password.length<8){
            return res.status(400).json({
                message:'Password is too short'
            })
        }
        const normalizedemail=email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedemail)) {
            return res.status(400).json({
                message: "Invalid email format"
        });
       }

       if (
            name.trim().length > 100 ||
            normalizedemail.length > 255 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
        return res.status(400).json({
            message: "Input exceeds allowed length"
        });
    }
        const existinguser=await pool.query(
            "SELECT email FROM users where email=$1",
            [normalizedemail]
        );
        if(existinguser.rows.length>0){
            return res.status(409).json({
                message:'Email already registered'
            });
        }
        const hashedPassword= await bcrypt.hash(password,10);
        const newUser= await pool.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1,$2,$3)
             RETURNING id, name, email, created_at`,
             [name.trim(),normalizedemail,hashedPassword]
        );



        return res.status(201).json({
            message: "User registered successfully",
            user: newUser.rows[0]
        })

    }
    catch(error){
        console.log("Error Occured:",error);
        if(error.code==="23505"){
            return res.status(409).json({
                message:'Email already registered'

            })
        }
        return res.status(500).json({
           message:'Internal server error' 
        });
        
    }

}
export async function login(req,res){
    try{
        const {email, password}=req.body ?? {}
        if(
            typeof email!=='string' || email.trim()===''||
            typeof password!=='string' || password.trim()===''
            
        ){
            return res.status(400).json({
                message:'Invalid input-Missing field'
            })
        }

        const normalizedemail=email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedemail)) {
            return res.status(400).json({
                message: "Invalid email format"
        });
       }
         if (
            normalizedemail.length > 255 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Input exceeds allowed length"
            });
        }
        const result= await pool.query(
            `SELECT id, name, email, password_hash
            FROM users
            WHERE email = $1`,
            [normalizedemail]
        )
        if (result.rows.length === 0){
            return res.status(401).json({
              message:'Invalid email or password'
        });
    }
        const user=result.rows[0]
        const ismatch= await bcrypt.compare(password,user.password_hash);
        if (!ismatch){
            return res.status(401).json({
                message:'Invalid email or password'
            })
        }
        console.log("JWT secret loaded:", Boolean(process.env.JWT_SECRET));
        console.log("JWT expiry:", process.env.JWT_EXPIRES_IN);
        const token = jwt.sign(
          { id: user.id },
          process.env.JWT_SECRET,
          { expiresIn: process.env.JWT_EXPIRES_IN }
);
        return res.status(200).json({
            message: "Login successful",
            token: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
    }
});
    
    }
    catch(error){
        console.log("Error occured:",error)
        return res.status(500).json({
            message:'Internal Server error'
        })
    }

}