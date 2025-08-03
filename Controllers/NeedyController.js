const NeedyColRefWpic = require("../Models/needyModel");
const fs = require("fs");
const path = require("path");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const dotenv = require("dotenv");
dotenv.config();
const UsercolRefmed = require("../Models/medicineModel");
const UsercolRefdonor = require("../Models/donorModel");
const UsercolRefequip=require("../Models/equipModel");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
console.log("Gemini API Key (env):", process.env.GEMINI_API_KEY)
const outputFolder = path.join(__dirname, "../uploads/needy");
if (!fs.existsSync(outputFolder)) fs.mkdirSync(outputFolder, { recursive: true });

const cleanJSONResponse = (text) => {
    try {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("No JSON found in Gemini response");
        return JSON.parse(jsonMatch[0]);
    } catch (err) {
        console.error("JSON Clean/Parse Error:", err.message);
        return {};
    }
};

const parseGeminiResponse = (rawText) => {
    const data = cleanJSONResponse(rawText);
    return {
        name: data.name || "",
        dob: data.dob ? new Date(data.dob) : "",
        gender: data.gender || "",
        address: data.address || "",
    };
};

const uploadFront = async (req, res) => {
    try {
        const file = req.files.frontadhar;
        const savePath = path.join(outputFolder, "front_" + Date.now() + path.extname(file.name));
        await file.mv(savePath);

        const model = genAI.getGenerativeModel({ model: "models/gemini-1.5-flash" });
        const imageBytes = fs.readFileSync(savePath).toString("base64");
        const result = await model.generateContent([
            {
                text: `Extract the following from the Aadhaar image and respond strictly as minified JSON with keys in lowercase only:
{"name": "", "dob": "YYYY-MM-DD", "gender": "", "address": ""}`,
            },
            {
                inlineData: { mimeType: file.mimetype, data: imageBytes },
            },
        ]);
        const text = result.response.text();
        const extracted = parseGeminiResponse(text);

        res.json({ status: true, extracted, imageUrl: savePath });
    } catch (err) {
        console.error(err);
        res.json({ status: false, msg: "Front Aadhaar upload failed" });
    }
};

const uploadBack = async (req, res) => {
    try {
        const file = req.files.backadhar;
        const savePath = path.join(outputFolder, "back_" + Date.now() + path.extname(file.name));
        await file.mv(savePath);

        const model = genAI.getGenerativeModel({ model: "models/gemini-1.5-flash" });
        const imageBytes = fs.readFileSync(savePath).toString("base64");
        const result = await model.generateContent([
            {
                text: `Extract ONLY the address from the Aadhaar image and respond strictly as minified JSON:
{"address": ""}`,
            },
            {
                inlineData: { mimeType: file.mimetype, data: imageBytes },
            },
        ]);
        const text = result.response.text();
        const extracted = parseGeminiResponse(text);

        res.json({ status: true, extracted, imageUrl: savePath });
    } catch (err) {
        console.error(err);
        res.json({ status: false, msg: "Back Aadhaar upload failed" });
    }
};

const saveNeedy = async (req, res) => {
    try {
        const doc = await NeedyColRefWpic.create(req.body);
        res.json({ status: true, data: doc });
    } catch (err) {
        console.error(err);
        res.json({ status: false, msg: err.message });
    }
};

const fetchNeedy = async (req, res) => {
    try {
        const doc = await NeedyColRefWpic.findOne({ emailid: req.body.emailid });
        if (!doc) return res.json({ status: false, msg: "No record found" });
        res.json({ status: true, data: doc });
    } catch (err) {
        console.error(err);
        res.json({ status: false, msg: "Fetch failed" });
    }
};


async function findmed(req, res) {
    const { city, medicineName } = req.body;
    //console.log('🟡 Incoming request with:', { city, medicineName });
    if (!city || !medicineName) {
        //console.log('🔴 Missing city or medicineName');
        return res.status(400).json({ status: false, msg: "City and medicine name are required" });
    }

    try {
        const trimmedCity = city.trim().toLowerCase();
        const trimmedMedicine = medicineName.trim().toLowerCase();

        const emails = await UsercolRefdonor.distinct('emailid', {
            city: { $regex: new RegExp(`^${trimmedCity}$`, 'i') }
        });



        if (emails.length === 0) {

            return res.json({ status: true, medicines: [] });
        }

        console.log('🔍 Querying medicines with:', {
            email: { $in: emails },
            medicine: new RegExp(trimmedMedicine, 'i')
        });


        const meds = await UsercolRefmed.find({
            email: { $in: emails },
            medicineName: { $regex: medicineName, $options: 'i' }
        }).lean();


        res.json({ status: true, medicines: meds });
    } catch (err) {

        res.status(500).json({ status: false, msg: "Server error" });
    }
};


async function findequip(req, res) {
    const { city, equipmentName } = req.body;
   // console.log('🟡 Incoming request with:', { city,equipmentName  });
    if (!city || !equipmentName) {
        //console.log('🔴 Missing city or medicineName');
        return res.status(400).json({ status: false, msg: "City and medicine name are required" });
    }

    try {
        const trimmedCity = city.trim().toLowerCase();
        const trimmedMedicine = equipmentName.trim().toLowerCase();

        const emails = await UsercolRefdonor.distinct('emailid', {
            city: { $regex: new RegExp(`^${trimmedCity}$`, 'i') }
        });



        if (emails.length === 0) {

            return res.json({ status: true, equipments: [] });
        }

        console.log('🔍 Querying medicines with:', {
            email: { $in: emails },
            medicine: new RegExp(trimmedMedicine, 'i')
        });


        const equips = await UsercolRefequip.find({
            email: { $in: emails },
            equipmentName: { $regex: equipmentName, $options: 'i' }
        }).lean();


        res.json({ status: true, equipments: equips });
    } catch (err) {

        res.status(500).json({ status: false, msg: "Server error" });
    }
};

async function donordetail(req, res) {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ status: false, msg: "Email is required" });
    }

    try {
        const donor = await UsercolRefdonor.findOne({ emailid: email }).lean();
        if (!donor) {
            return res.json({ status: false, msg: "Donor not found" });
        }
        res.json({ status: true, donor });
    } catch (err) {
        console.error(err);
        res.status(500).json({ status: false, msg: "Server error" });
    }
};

async function donoredetail(req, res) {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ status: false, msg: "Email is required" });
    }

    try {
        const donor = await UsercolRefdonor.findOne({ emailid: email }).lean();
        if (!donor) {
            return res.json({ status: false, msg: "Donor not found" });
        }
        res.json({ status: true, donor });
    } catch (err) {
        console.error(err);
        res.status(500).json({ status: false, msg: "Server error" });
    }
};





module.exports = { findmed,findequip, donordetail,donoredetail, uploadFront, uploadBack, saveNeedy, fetchNeedy };