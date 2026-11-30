const router = require('express').Router();
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const User = require('../models/User');

const dir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(dir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: dir,
    filename: (req, f, cb) => cb(null, Date.now() + path.extname(f.originalname).toLowerCase()),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, f, cb) =>
    ['image/jpeg', 'image/png'].includes(f.mimetype)
      ? cb(null, true)
      : cb(Object.assign(new Error('Validation failed'), { status: 400, errors: { profilePicture: 'Only JPG or PNG allowed' } })),
});

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pub = (u) => { const o = u.toObject(); delete o.password; return o; };
const fields = (b) => ({
  fullName: b.fullName.trim(), email: b.email.toLowerCase().trim(), mobile: b.mobile,
  age: Number(b.age), dob: b.dob, gender: b.gender, country: b.country, state: b.state,
  hobbies: b.hobbies, address: b.address.trim(), terms: true,
});
const removeFile = (p) => p && fs.unlink(p, () => {});

function validate(b, isEdit) {
  const e = {};
  if (!b.fullName || b.fullName.trim().length < 3) e.fullName = 'Full name must be at least 3 characters';
  if (!/^\S+@\S+\.\S+$/.test(b.email || '')) e.email = 'Enter a valid email address';
  if (!isEdit || b.password) {
    if (!/^(?=.*[A-Za-z])(?=.*\d).{6,}$/.test(b.password || '')) e.password = 'Use 6+ characters with a letter and a number';
    if (b.password !== b.confirmPassword) e.confirmPassword = 'Passwords do not match';
  }
  if (!/^\d{10}$/.test(b.mobile || '')) e.mobile = 'Enter a 10-digit mobile number';
  const age = Number(b.age);
  if (!Number.isInteger(age) || age < 18 || age > 100) e.age = 'Age must be between 18 and 100';
  const d = new Date(b.dob);
  if (!b.dob || isNaN(d) || d > new Date()) e.dob = 'Enter a valid date of birth in the past';
  if (!['Male', 'Female', 'Other'].includes(b.gender)) e.gender = 'Select a gender';
  if (!b.country) e.country = 'Select a country';
  if (!b.state) e.state = 'Select a state';
  if (!b.address || b.address.trim().length < 5) e.address = 'Enter your address';
  if (String(b.terms) !== 'true') e.terms = 'You must accept the terms';
  return e;
}
const fail = (res, errors) => res.status(400).json({ message: 'Validation failed', errors });

// READ all (search + status filter)
router.get('/', async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const q = {};
    if (search) q.$or = [{ fullName: new RegExp(esc(search), 'i') }, { email: new RegExp(esc(search), 'i') }];
    if (status) q.status = status;
    res.json(await User.find(q).select('-password').sort('-createdAt'));
  } catch (e) { next(e); }
});

// READ one
router.get('/:id', async (req, res, next) => {
  try {
    const u = await User.findById(req.params.id).select('-password');
    if (!u) return res.status(404).json({ message: 'User not found' });
    res.json(u);
  } catch (e) { next(e); }
});

// CREATE
router.post('/', upload.single('profilePicture'), async (req, res, next) => {
  try {
    const b = { ...req.body, hobbies: [].concat(req.body.hobbies || []) };
    const errors = validate(b, false);
    if (!req.file) errors.profilePicture = 'Profile picture is required';
    if (!errors.email && (await User.findOne({ email: b.email.toLowerCase().trim() }))) errors.email = 'This email is already registered';
    if (Object.keys(errors).length) { removeFile(req.file?.path); return fail(res, errors); }
    const user = await User.create({
      ...fields(b),
      password: await bcrypt.hash(b.password, 10),
      profilePicture: '/uploads/' + req.file.filename,
    });
    res.status(201).json(pub(user));
  } catch (e) {
    removeFile(req.file?.path);
    if (e.code === 11000) return fail(res, { email: 'This email is already registered' });
    next(e);
  }
});

// UPDATE
router.put('/:id', upload.single('profilePicture'), async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) { removeFile(req.file?.path); return res.status(404).json({ message: 'User not found' }); }
    const b = { ...req.body, hobbies: [].concat(req.body.hobbies || []) };
    const errors = validate(b, true);
    if (!errors.email && (await User.findOne({ email: b.email.toLowerCase().trim(), _id: { $ne: user._id } }))) errors.email = 'This email is already registered';
    if (Object.keys(errors).length) { removeFile(req.file?.path); return fail(res, errors); }
    Object.assign(user, fields(b));
    if (b.password) user.password = await bcrypt.hash(b.password, 10);
    if (req.file) { removeFile(path.join(__dirname, '..', user.profilePicture)); user.profilePicture = '/uploads/' + req.file.filename; }
    await user.save();
    res.json(pub(user));
  } catch (e) {
    removeFile(req.file?.path);
    if (e.code === 11000) return fail(res, { email: 'This email is already registered' });
    next(e);
  }
});

// ACTIVATE / DEACTIVATE
router.patch('/:id/status', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.status = user.status === 'Active' ? 'Inactive' : 'Active';
    await user.save();
    res.json(pub(user));
  } catch (e) { next(e); }
});

// DELETE
router.delete('/:id', async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    removeFile(path.join(__dirname, '..', user.profilePicture));
    res.json({ message: 'User deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
