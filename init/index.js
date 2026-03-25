const mongoose = require("mongoose");
const initdata = require("./data.js");
const listning = require("../models/listning.js");


const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
main().then(() => {
    console.log("connect to DB");
}).catch(err => {
    console.log(err);

})


async function main() {
    await mongoose.connect(MONGO_URL);

}

const initDb=async()=>{

    await listning.deletemany();
    await listning.insertmany(initdata.data);
    console.log("Data insization");


}

initDb();
