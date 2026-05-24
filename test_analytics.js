const mongoose = require('mongoose');
const Booking = require('./models/Booking');
const User = require('./models/User');
const Property = require('./models/Property');
const dotenv = require('dotenv');

dotenv.config({ path: './.env' });

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/rentinstead').then(async () => {
  try {
    const totalUsers = await User.countDocuments({});
    console.log("totalUsers:", totalUsers);
    
    const totalListings = await Property.countDocuments({});
    console.log("totalListings:", totalListings);

    const totalBookings = await Booking.countDocuments({});
    console.log("totalBookings:", totalBookings);

    const bookings = await Booking.find({ status: { $ne: 'cancelled' } });
    console.log("bookings length:", bookings.length);

    const totalRevenue = bookings.reduce((acc, booking) => acc + (booking.totalPrice || 0), 0);
    console.log("totalRevenue:", totalRevenue);

    const monthlyRevenue = await Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { month: { $month: "$createdAt" }, year: { $year: "$createdAt" } },
          total: { $sum: "$totalPrice" }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);
    console.log("monthlyRevenue:", monthlyRevenue);

    const categories = await Property.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    console.log("categories:", categories);

    console.log("Success");
  } catch (error) {
    console.error("Error:", error);
  } finally {
    mongoose.disconnect();
  }
});
