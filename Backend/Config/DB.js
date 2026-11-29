const mongoose = require('mongoose')
require('dotenv').config()


const dburl=process.env.DBurl
const ConnectDB  = async ()=>{
    try{
        await mongoose.connect(dburl)
        console.log(console.log('DB is connected'))
    } catch (err) {
        console.log(err)
        throw err
    }
}

module.exports = ConnectDB ;
