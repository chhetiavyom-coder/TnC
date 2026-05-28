require('dotenv').config();
const express=require('express')
const cors=require('cors')
const checkRouter=require('./routers/checkRouter')
const dashboardRouter = require('./routers/dashboard');
const tracker=require('./routers/tracker')
const authRouter=require('./routers/authRouter')
require('./db');

const server=express()
server.use(cors())
server.use(express.json());

server.use('/TandCs',checkRouter)
server.use('/dashboard', dashboardRouter);
server.use('/tracker',tracker)
server.use('/authRouter',authRouter)

server.listen(8989,()=>
{
    console.log("Server : http://localhost:8989");
})