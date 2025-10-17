import Joi from 'joi';

const addressSchema = Joi.object({
  street: Joi.string().required().min(2).max(100),
  number: Joi.string().required().min(1).max(10),
  complement: Joi.string().max(50).optional(),
  neighborhood: Joi.string().required().min(2).max(50),
  city: Joi.string().required().min(2).max(50),
  state: Joi.string().required().length(2),
  zipCode: Joi.string().required().pattern(/^\d{5}-?\d{3}$/),
  country: Joi.string().default('BR').length(2)
});

const paymentMethodDetailsSchema = Joi.object({
  cardNumber: Joi.string().when('$type', {
    is: Joi.string().valid('credit_card', 'debit_card'),
    then: Joi.string().required().pattern(/^\d{13,19}$/),
    otherwise: Joi.forbidden()
  }),
  cardHolder: Joi.string().when('$type', {
    is: Joi.string().valid('credit_card', 'debit_card'),
    then: Joi.string().required().min(2).max(100),
    otherwise: Joi.forbidden()
  }),
  expiryMonth: Joi.string().when('$type', {
    is: Joi.string().valid('credit_card', 'debit_card'),
    then: Joi.string().required().pattern(/^(0[1-9]|1[0-2])$/),
    otherwise: Joi.forbidden()
  }),
  expiryYear: Joi.string().when('$type', {
    is: Joi.string().valid('credit_card', 'debit_card'),
    then: Joi.string().required().pattern(/^\d{4}$/),
    otherwise: Joi.forbidden()
  }),
  cvv: Joi.string().when('$type', {
    is: Joi.string().valid('credit_card', 'debit_card'),
    then: Joi.string().required().pattern(/^\d{3,4}$/),
    otherwise: Joi.forbidden()
  }),
  pixKey: Joi.string().when('$type', {
    is: 'pix',
    then: Joi.string().required().min(5).max(100),
    otherwise: Joi.forbidden()
  }),
  dueDate: Joi.date().when('$type', {
    is: 'boleto',
    then: Joi.date().required().min('now'),
    otherwise: Joi.forbidden()
  })
});

const paymentMethodSchema = Joi.object({
  type: Joi.string().required().valid('credit_card', 'debit_card', 'pix', 'boleto', 'paypal'),
  details: paymentMethodDetailsSchema
});

export const validationSchemas = {
  customer: Joi.object({
    name: Joi.string().required().min(2).max(100),
    email: Joi.string().required().email().lowercase(),
    document: Joi.string().required().pattern(/^\d{11}$|^\d{14}$/),
    phone: Joi.string().pattern(/^\(\d{2}\)\s\d{4,5}-\d{4}$/).optional(),
    address: addressSchema.optional()
  }),

  customerUpdate: Joi.object({
    name: Joi.string().min(2).max(100).optional(),
    email: Joi.string().email().lowercase().optional(),
    document: Joi.string().pattern(/^\d{11}$|^\d{14}$/).optional(),
    phone: Joi.string().pattern(/^\(\d{2}\)\s\d{4,5}-\d{4}$/).optional(),
    address: addressSchema.optional()
  }).min(1),

  paymentRequest: Joi.object({
    customerId: Joi.string().required(),
    amount: Joi.number().required().min(0.01).max(100000),
    currency: Joi.string().required().valid('BRL', 'USD', 'EUR'),
    paymentMethod: paymentMethodSchema.required(),
    description: Joi.string().max(500).optional(),
    metadata: Joi.object().optional()
  }),

  refundRequest: Joi.object({
    amount: Joi.number().min(0.01).max(100000).optional()
  }),

  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sortBy: Joi.string().optional(),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc')
  })
};