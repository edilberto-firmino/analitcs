import { Customer } from '../models/Customer';
import { Customer as ICustomer, PaginationParams, PaginatedResponse } from '../types';

export class CustomerService {
  async createCustomer(customerData: Partial<ICustomer>): Promise<ICustomer> {
    try {
      const customer = new Customer(customerData);
      await customer.save();
      return customer;
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('Email ou documento já cadastrado');
      }
      throw error;
    }
  }

  async getCustomerById(customerId: string): Promise<ICustomer | null> {
    return await Customer.findById(customerId);
  }

  async getCustomerByEmail(email: string): Promise<ICustomer | null> {
    return await Customer.findOne({ email: email.toLowerCase() });
  }

  async getCustomerByDocument(document: string): Promise<ICustomer | null> {
    return await Customer.findOne({ document });
  }

  async updateCustomer(customerId: string, updateData: Partial<ICustomer>): Promise<ICustomer | null> {
    try {
      const customer = await Customer.findByIdAndUpdate(
        customerId,
        { ...updateData, updatedAt: new Date() },
        { new: true, runValidators: true }
      );
      return customer;
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('Email ou documento já cadastrado');
      }
      throw error;
    }
  }

  async deleteCustomer(customerId: string): Promise<boolean> {
    const result = await Customer.findByIdAndDelete(customerId);
    return !!result;
  }

  async listCustomers(params: PaginationParams): Promise<PaginatedResponse<ICustomer>> {
    const { page, limit, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * limit;

    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const customers = await Customer.find()
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Customer.countDocuments();

    return {
      data: customers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async searchCustomers(query: string, params: PaginationParams): Promise<PaginatedResponse<ICustomer>> {
    const { page, limit, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * limit;

    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const searchRegex = new RegExp(query, 'i');
    const searchQuery = {
      $or: [
        { name: searchRegex },
        { email: searchRegex },
        { document: searchRegex }
      ]
    };

    const customers = await Customer.find(searchQuery)
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Customer.countDocuments(searchQuery);

    return {
      data: customers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
}