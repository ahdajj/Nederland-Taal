const mongoose = require('mongoose')
require('dotenv').config()


const dburl=process.env.DBurl
mongoose.connect(dburl)
.then(()=>{console.log('DB is connected')})
.catch((err)=>{console.log(err)})