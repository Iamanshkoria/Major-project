const Joi = require("joi");

module.exports.reviewSchema = Joi.object({

    review: Joi.object({

        rating: Joi.number()
            .required()
            .min(1)
            .max(5),

        comment: Joi.string()
            .required()
            .min(5)
            .max(500)

    }).required()

});