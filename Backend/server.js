const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect('mongodb+srv://susmi170205_db_user:hotel@cluster0.7retg4r.mongodb.net/?appName=Cluster0', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(()=> console.log('MongoDB connected'))
.catch(err => console.log(err));

// Order Schema
const orderSchema = new mongoose.Schema({
  user: String,
  name: String,
  phone: String,
  address: String,
  items: Array,
  total: Number,
  date: { type: Date, default: Date.now }
});

const Order = mongoose.model('Order', orderSchema);

// POST /orders
app.post('/orders', async (req,res)=>{
  try{
    const order = new Order(req.body);
    await order.save();
    res.json({success:true, order});
  } catch(err){
    console.error(err);
    res.json({success:false, error: err.message});
  }
});

// GET /orders -> Fetch all orders
app.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find();
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /orders/:id -> Delete an order by ID
app.delete('/orders/:id', async (req, res) => {
  try {
    const deletedOrder = await Order.findByIdAndDelete(req.params.id);
    if (!deletedOrder) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.json({ success: true, message: 'Order deleted', deletedOrder });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});


// Start server
app.listen(5000, ()=> console.log('Server running at http://localhost:5000'));
