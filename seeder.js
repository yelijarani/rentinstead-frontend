const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Property = require('./models/Property');
const { sampleUser, sampleProperties } = require('./data/sampleData');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const importData = async () => {
  try {
    await connectDB();
    await User.deleteMany();
    await Property.deleteMany();

    const userData = await sampleUser();
    const createdUser = await User.create(userData);

    const properties = sampleProperties(createdUser._id);
    await Property.insertMany(properties);

    console.log('Sample data imported successfully.');
    process.exit();
  } catch (error) {
    console.error(`Error importing sample data: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await connectDB();
    await Property.deleteMany();
    await User.deleteMany();

    console.log('Sample data removed successfully.');
    process.exit();
  } catch (error) {
    console.error(`Error removing sample data: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
