const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/prisoner.controller');

router.get('/', ctrl.getAll);
router.get('/room/:room', ctrl.getByRoom);
router.get('/:id', ctrl.getOne);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
