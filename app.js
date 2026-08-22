const express = require("express");

const app = express();

const ejsMate = require("ejs-mate");

const methodOverride = require("method-override");

const mongoose = require("mongoose");

const Listing = require("./Models/listing.js");

const Review = require("./Models/review.js");

const path = require("path");

const wrapAsync = require("./utils/wrapAsync.js");

const expresserror = require("./utils/expresserror.js");

const { reviewSchema } = require("./schema.js");


// =====================================================
// EJS SETUP
// =====================================================

app.engine("ejs", ejsMate);

app.set("view engine", "ejs");

app.set("views", path.join(__dirname, "views"));


// =====================================================
// MIDDLEWARE
// =====================================================

app.use(express.urlencoded({ extended: true }));

app.use(methodOverride("_method"));

app.use(
    express.static(
        path.join(__dirname, "init/public")
    )
);


// Logger

app.use((req, res, next) => {

    console.log(req.method, req.url);

    next();

});


// Default layout

app.use((req, res, next) => {

    res.locals.layout = "layouts/boilerplate";

    next();

});


// =====================================================
// MONGODB CONNECTION
// =====================================================

const MONGO_URL =
    "mongodb://127.0.0.1:27017/wanderlust";


async function main() {

    await mongoose.connect(MONGO_URL);

}


main()
    .then(() => {

        console.log("Connected to DB");

    })
    .catch((err) => {

        console.log(err);

    });


// =====================================================
// JOI REVIEW VALIDATION
// =====================================================

const validateReview = (req, res, next) => {

    const { error } =
        reviewSchema.validate(req.body);

    if (error) {

        const message = error.details
            .map((el) => el.message)
            .join(", ");

        throw new expresserror(
            400,
            message
        );

    }

    next();

};


// =====================================================
// HOME
// =====================================================

app.get("/", (req, res) => {

    res.redirect("/listing");

});


// =====================================================
// ALL LISTINGS
// =====================================================

app.get(
    "/listing",
    wrapAsync(async (req, res) => {

        const alllisting =
            await Listing.find({});

        res.render(
            "listing/index",
            {
                alllisting
            }
        );

    })
);


// =====================================================
// NEW LISTING FORM
// =====================================================

app.get(
    "/listing/new",
    (req, res) => {

        res.render("listing/new");

    }
);


// =====================================================
// CREATE LISTING
// =====================================================

app.post(
    "/listing",
    wrapAsync(async (req, res) => {

        const newlisting =
            new Listing(req.body.listing);

        await newlisting.save();

        res.redirect("/listing");

    })
);


// =====================================================
// SHOW LISTING + REVIEWS
// =====================================================

app.get(
    "/listing/:id",
    wrapAsync(async (req, res) => {

        const { id } = req.params;


        const listing =
            await Listing
                .findById(id)
                .populate("review");


        if (!listing) {

            throw new expresserror(
                404,
                "Listing Not Found"
            );

        }


        res.render(
            "listing/show",
            {
                listing
            }
        );

    })
);


// =====================================================
// EDIT LISTING PAGE
// =====================================================

app.get(
    "/listing/:id/edit",
    wrapAsync(async (req, res) => {

        const { id } = req.params;


        const listing =
            await Listing.findById(id);


        if (!listing) {

            throw new expresserror(
                404,
                "Listing Not Found"
            );

        }


        res.render(
            "listing/edit",
            {
                listing
            }
        );

    })
);


// =====================================================
// UPDATE LISTING
// =====================================================

app.put(
    "/listing/:id",
    wrapAsync(async (req, res) => {

        const { id } = req.params;


        await Listing.findByIdAndUpdate(
            id,
            {
                ...req.body.listing
            }
        );


        res.redirect(
            `/listing/${id}`
        );

    })
);


// =====================================================
// DELETE LISTING
// =====================================================

app.delete(
    "/listing/:id",
    wrapAsync(async (req, res) => {

        const { id } = req.params;


        // Find listing

        const listing =
            await Listing.findById(id);


        if (!listing) {

            throw new expresserror(
                404,
                "Listing Not Found"
            );

        }


        // Delete all reviews
        // belonging to this listing

        await Review.deleteMany({

            _id: {
                $in: listing.review
            }

        });


        // Delete listing

        await Listing.findByIdAndDelete(id);


        // Redirect

        res.redirect("/listing");

    })
);


// =====================================================
// CREATE REVIEW
// =====================================================

app.post(
    "/listing/:id/reviews",

    validateReview,

    wrapAsync(async (req, res) => {

        const { id } = req.params;


        // Find listing

        const listing =
            await Listing.findById(id);


        if (!listing) {

            throw new expresserror(
                404,
                "Listing Not Found"
            );

        }


        // Create review

        const newReview =
            new Review(req.body.review);


        // Save review

        await newReview.save();


        // Add review ID
        // into listing

        listing.review.push(
            newReview._id
        );


        // Save listing

        await listing.save();


        // Redirect

        res.redirect(
            `/listing/${id}`
        );

    })
);


// =====================================================
// DELETE REVIEW
// =====================================================

app.delete(
    "/listing/:listingId/reviews/:reviewId",

    wrapAsync(async (req, res) => {

        const {
            listingId,
            reviewId
        } = req.params;


        // Delete Review document

        await Review.findByIdAndDelete(
            reviewId
        );


        // Remove Review ID
        // from Listing

        await Listing.findByIdAndUpdate(

            listingId,

            {
                $pull: {
                    review: reviewId
                }
            }

        );


        // Redirect

        res.redirect(
            `/listing/${listingId}`
        );

    })
);


// =====================================================
// 404 ERROR
// =====================================================

app.use(
    (req, res, next) => {

        next(
            new expresserror(
                404,
                "Page Not Found"
            )
        );

    }
);


// =====================================================
// ERROR HANDLER
// =====================================================

app.use(
    (err, req, res, next) => {

        const {
            status = 500,
            message = "Something went wrong"
        } = err;


        res.status(status);


        res.render(
            "listing/error",
            {
                status,
                message
            }
        );

    }
);


// =====================================================
// SERVER
// =====================================================

app.listen(
    8080,
    () => {

        console.log(
            "Server running on port 8080"
        );

    }
);