require('dotenv').config();
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const express = require('express');
const app = express();
const port = process.env.PORT || 4000

app.use(cors());
app.use(express.json())

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.p9igsxk.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        await client.connect();
        const DB = client.db('ElectroMartDb');
        const allCategories = DB.collection('categorise');
        const productsCollection = DB.collection('products');

        app.get('/all_category', async (req, res) => {
            try {
                const result = await allCategories.find().toArray();
                res.send(result);
            } catch (err) {
                res.status(500).send({ error: err.message });
            }
        });
        // get products from products collection
        app.get('/get_products', async (req, res) => {
            const products = await productsCollection.find().toArray();
            res.send(products);
        })

        app.get('/latest_products', async (req, res) => {
            const products = await productsCollection.find().sort({ createdAt: -1 }).limit(8).toArray();
            res.send(products);
        })

        // add products in products collection
        app.post('/add_products', async (req, res) => {
            const product = req.body;
            console.log(product);
            const newProduct = {
                ...product,
                createdAt: new Date()
            }
            const result = await productsCollection.insertOne(newProduct);
            res.send(result);
        })
        app.delete('/delete_product/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await productsCollection.deleteOne(query);
            res.send(result);
        })
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. Successfully connected to MongoDB!");
    } catch (err) {
        console.error(err);
    }
}

run().catch(console.dir);

app.get('/', (req, res) => {
    res.send('My app server is running...');
});

app.listen(port, () => {
    console.log(`Server side is running on port ${port}...`);
});
