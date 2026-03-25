const mongoose = require("mongoose");
const initdata = require("./data.js");
const listing = require("../Models/listing.js");


const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
main().then(() => {
    console.log("connect to DB");
}).catch(err => {
   console.log(__dirname);

})


async function main() {
    await mongoose.connect(MONGO_URL);

}

const initDb = async () => {
    await listing.deleteMany({});
    await listing.insertMany(initdata.data);
    console.log("Data initialized");
};

initDb();
