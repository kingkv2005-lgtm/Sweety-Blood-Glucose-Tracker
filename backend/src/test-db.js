import pool from './config/db.js';
async function testConnection() {
    try{        
        const result=await pool.query("SELECT NOW()");
        console.log("Database connected successfully");
        console.log(result.rows);
    }
    catch (error){
        console.log("Database connection failed:", error.message); 
    }
    finally{
        await pool.end();
    }
    
}
testConnection();