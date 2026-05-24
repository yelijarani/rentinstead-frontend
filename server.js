const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const propertyRoutes = require('./routes/propertyRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { initSocket } = require('./utils/socket');
const User = require('./models/User');
const Property = require('./models/Property');
const Category = require('./models/Category');
const { sampleUser, sampleProperties } = require('./data/sampleData');
require('express-async-errors');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const defaultCategories = [
  { title: 'Cameras', slug: 'cameras', label: 'Cameras', emoji: '📷', accent: 'from-sky-500 to-blue-600', group: 'Electronics', description: 'Premium camera bodies, lenses, and action gear.', isBuiltIn: true },
  { title: 'Electronics', slug: 'electronics', label: 'Electronics', emoji: '💻', accent: 'from-violet-500 to-indigo-700', group: 'Electronics', description: 'Laptops, monitors, consoles, and other smart devices.', isBuiltIn: true },
  { title: 'Furniture', slug: 'furniture', label: 'Furniture', emoji: '🛋️', accent: 'from-amber-400 to-amber-600', group: 'Furniture', description: 'Sofas, tables, chairs, and bedroom essentials.', isBuiltIn: true },
  { title: 'Gaming', slug: 'gaming', label: 'Gaming', emoji: '🎮', accent: 'from-pink-500 to-rose-600', group: 'Electronics', description: 'Console rentals, accessories, and gaming setups.', isBuiltIn: true },
  { title: 'Bikes', slug: 'bikes', label: 'Bikes', emoji: '🚲', accent: 'from-emerald-500 to-lime-600', group: 'Vehicles', description: 'Road bikes, mountain bikes, and electric rides.', isBuiltIn: true },
  { title: 'Apartments', slug: 'apartments', label: 'Apartments', emoji: '🏢', accent: 'from-orange-500 to-amber-600', group: 'Property Rentals', description: 'Stylish stays and apartment rentals in your city.', isBuiltIn: true },
  { title: 'Clothes', slug: 'clothes', label: 'Clothes', emoji: '👔', accent: 'from-rose-500 to-pink-600', group: 'Fashion', description: 'Formal wear, party outfits, and seasonal clothing.', isBuiltIn: true },
  { title: 'Sports', slug: 'sports', label: 'Sports', emoji: '⚽', accent: 'from-cyan-500 to-teal-600', group: 'Lifestyle', description: 'Equipment rentals for fitness, training, and outdoor games.', isBuiltIn: true },
  { title: 'Tools', slug: 'tools', label: 'Tools', emoji: '🔧', accent: 'from-slate-500 to-zinc-600', group: 'Home & Repair', description: 'Power tools, hand tools, and repair essentials.', isBuiltIn: true },
  { title: 'Camping', slug: 'camping', label: 'Camping', emoji: '⛺', accent: 'from-lime-500 to-emerald-600', group: 'Outdoor', description: 'Tents, coolers, and outdoor gear for your next trip.', isBuiltIn: true },
  { title: 'DJ Lights', slug: 'dj-lights', label: 'DJ Lights', emoji: '💡', accent: 'from-purple-500 to-pink-600', group: 'Events & Others', description: 'Professional lighting systems for events and performances.', isBuiltIn: true },
];

const app = express();
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const allowedOrigins = [process.env.FRONTEND_URL || 'http://localhost:5173', 'http://127.0.0.1:5173'];
const corsOptions = {
  origin: (origin, callback) => {
    // allow requests with no origin (like mobile apps or server-to-server)
    if (!origin) return callback(null, true);

    // allow explicitly configured frontend URL
    if (allowedOrigins.includes(origin)) return callback(null, true);

    // allow any localhost origin (different dev ports)
    try {
      const url = new URL(origin);
      if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
        return callback(null, true);
      }
    } catch (err) {
      // fallthrough
    }

    callback(new Error(`CORS policy does not allow access from ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  preflightContinue: false,
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadDir));

app.get('/', (req, res) => {
  res.json({ message: 'Rent Instead of Buy API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', paymentRoutes);

// Also accept requests mounted without the /api prefix to be resilient
app.use('/properties', propertyRoutes);


app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const seedSampleData = async () => {
  try {
    const bcrypt = require('bcryptjs');
    const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    if (configuredAdminEmail) {
      const salt = await bcrypt.genSalt(10);
      let admin = await User.findOne({ email: configuredAdminEmail });

      if (!admin) {
        const hashedPassword = await bcrypt.hash(process.env.ADMIN_INITIAL_PASSWORD || 'Admin@123', salt);
        admin = await User.create({
          name: 'Single Admin',
          email: configuredAdminEmail,
          password: hashedPassword,
          role: 'admin',
          trusted: true,
        });
        console.log('Created configured admin:', admin.email);
      } else if (admin.role !== 'admin') {
        admin.role = 'admin';
        admin.trusted = true;
        await admin.save();
      }

      const demotedAdmins = await User.updateMany(
        { role: 'admin', email: { $ne: configuredAdminEmail } },
        { $set: { role: 'user' } }
      );

      if (demotedAdmins.modifiedCount > 0) {
        console.log(`Demoted ${demotedAdmins.modifiedCount} non-configured admin users.`);
      }
    } else {
      console.warn('ADMIN_EMAIL is not configured. Single-admin enforcement is disabled until it is set.');
    }

    const categoryCount = await Category.countDocuments();
    if (categoryCount === 0) {
      await Category.insertMany(defaultCategories);
      console.log(`Seeded ${defaultCategories.length} default categories.`);
    }

    const existingProperties = await Property.countDocuments();
    if (existingProperties > 0) {
      console.log('Existing properties found. Skipping sample seed.');
      return;
    }

    console.log('No properties found. Seeding sample data...');
    const seedUser = await sampleUser();
    let owner = await User.findOne({ email: seedUser.email });

    if (!owner) {
      owner = await User.create(seedUser);
      console.log('Created seed user:', owner.email);
    }

    const properties = sampleProperties(owner._id);
    await Property.insertMany(properties);
    console.log(`Seeded ${properties.length} sample properties.`);
  } catch (error) {
    console.error('Error seeding sample data:', error.message);
  }
};

const startServer = async () => {
  try {
    await connectDB();
    await seedSampleData();

    // Ensure the desired port is free. If occupied, try to kill the process holding it (Windows/Linux supported).
    const ensurePortFree = (port) => {
      const { execSync } = require('child_process');
      try {
        if (process.platform === 'win32') {
          const out = execSync(`netstat -ano | findstr :${port}`).toString();
          const lines = out.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
          const pids = new Set();
          for (const line of lines) {
            const parts = line.split(/\s+/);
            const pid = parts[parts.length - 1];
            if (pid && pid !== String(process.pid) && pid !== '0') {
              pids.add(pid);
            }
          }
          for (const pid of pids) {
            console.log(`Killing process ${pid} using port ${port}`);
            try {
              execSync(`taskkill /PID ${pid} /F`);
            } catch (err) {
              console.warn('Failed to kill process', pid, err.message);
            }
          }
        } else {
          // macOS / Linux
          try {
            const out = execSync(`lsof -i :${port} -t || true`).toString();
            const pids = out.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
            for (const pid of pids) {
              if (pid && pid !== String(process.pid) && pid !== '0') {
                console.log(`Killing process ${pid} using port ${port}`);
                try {
                  execSync(`kill -9 ${pid}`);
                } catch (err) {
                  console.warn('Failed to kill process', pid, err.message);
                }
              }
            }
          } catch (err) {
            // ignore
          }
        }
      } catch (err) {
        // no-op if detection fails
      }
    };

    ensurePortFree(PORT);

    const server = http.createServer(app);
    const io = initSocket(server);

    io.on('connection', (socket) => {
      console.log('Socket connected:', socket.id);
    });

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);

      try {
        const expireBookingsJob = require('./jobs/expireBookings');
        expireBookingsJob.start();
        console.log('Expire bookings job started');
      } catch (err) {
        console.warn('Could not start expire bookings job:', err.message);
      }
    });

    process.on('unhandledRejection', (error) => {
      console.error('Unhandled Rejection:', error);
      server.close(() => process.exit(1));
    });

    process.on('uncaughtException', (error) => {
      console.error('Uncaught Exception:', error);
      server.close(() => process.exit(1));
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
