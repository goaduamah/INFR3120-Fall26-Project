
var express = require('express');
var router = express.Router();

// Import the ticket model and authentication middleware
var Ticket = require('../models/Tickets');
var ensureAuthenticated = require('../middleware/auth');

// Display the homepage
router.get('/', function(req, res, next) {
    res.render('index', { title: 'Campus IT Help Desk' });
});


// Display the form for creating a new support ticket
router.get('/tickets/new', function(req, res, next) {
  res.render('new-ticket', {
    title: 'Create Ticket',
    success: req.query.success === '1'
  });
});


// Create a new support ticket
router.post('/tickets', ensureAuthenticated, async function(req, res) {
    try {
        const { category, description } = req.body;

        if (!category || !description) {
            return res.status(400).json({
                message: 'Please complete all fields.'
            });
        }

        const newTicket = new Ticket({
            studentName: req.user.name,
            email: req.user.email,
            category: category,
            description: description.trim(),
            status: 'Open',
            createdBy: req.user._id
        });

        await newTicket.save();

        res.redirect('/tickets/new?success=1');

    } catch (error) {
        res.status(500).json({
            message: 'Could not create ticket'
        });
    }
});
  

// Update a ticket's status
router.post('/tickets/:id/update', ensureAuthenticated, async function(req, res) {
    try {
        const allowedStatuses = ['Open', 'In Progress', 'Resolved'];

        if (!allowedStatuses.includes(req.body.status)) {
            return res.status(400).send('Invalid ticket status');
        }

        const ticket = await Ticket.findOneAndUpdate(
            {
                _id: req.params.id,
                createdBy: req.user._id
            },
            { status: req.body.status },
            { new: true }
        );

        if (!ticket) {
            return res.status(404).send('Ticket not found');
        }

        res.redirect('/dashboard');

    } catch (error) {
        res.status(500).send('Could not update ticket');
    }
});

// Delete a ticket
router.post('/tickets/:id/delete', ensureAuthenticated, async function(req, res) {
    try {
        const ticket = await Ticket.findOneAndDelete({
            _id: req.params.id,
            createdBy: req.user._id
        });

        if (!ticket) {
            return res.status(404).send('Ticket not found');
        }

        res.redirect('/dashboard');

    } catch (error) {
        res.status(500).send('Could not delete ticket');
    }
});

// Display the ticket status dashboard
router.get('/dashboard', ensureAuthenticated, async function(req, res) {
    try {
        const tickets = await Ticket.find({
            createdBy: req.user._id
        }).sort({ createdAt: -1 });

        res.render('dashboard', {
            title: 'Ticket Status Dashboard',
            tickets: tickets
        });

    } catch (error) {
        res.status(500).send('Could not load tickets');
    }
});


module.exports = router;
