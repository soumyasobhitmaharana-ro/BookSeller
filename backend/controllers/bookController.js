import Book from "../models/bookModel.js";
import fs from "fs";
import path from "path";


//BOOK FUNCTION
export const createBook = async(req,res, next) => {
    try {
        const filename = req.file?.filename ?? null; 
        const imagePath = filename ? `/uploads/${filename}` : null;
        const {title, author, price, rating, category, description} = req.body;
        
        // Validate required fields
        if (!title || !author || !price || !category) {
            return res.status(400).json({ 
                message: 'Missing required fields: title, author, price, and category are required.' 
            });
        }

        // Parse price and rating as numbers (FormData sends everything as strings)
        const parsedPrice = parseFloat(price);
        const parsedRating = rating ? parseFloat(rating) : 4;

        if (isNaN(parsedPrice) || parsedPrice <= 0) {
            return res.status(400).json({ 
                message: 'Invalid price. Price must be a positive number.' 
            });
        }

        if (parsedRating < 1 || parsedRating > 5) {
            return res.status(400).json({ 
                message: 'Invalid rating. Rating must be between 1 and 5.' 
            });
        }
        
        const book = new Book ({
            title: title.trim(),
            author: author.trim(),
            price: parsedPrice,
            rating: parsedRating,
            category: category.trim(),
            description: description?.trim() || '',
            image: imagePath
        });
        
        const saved = await book.save();
        res.status(201).json({
            message: 'Book created successfully',
            book: saved
        });
    } catch (err) {
        console.error('Create book error:', err);
        // Handle Mongoose validation errors
        if (err.name === 'ValidationError') {
            const errors = Object.values(err.errors).map(e => e.message).join(', ');
            return res.status(400).json({ message: `Validation error: ${errors}` });
        }
        // Handle duplicate key errors
        if (err.code === 11000) {
            return res.status(400).json({ message: 'Book with this title already exists.' });
        }
        next(err);        
    }
}


//GET BOOKS
export const getBooks = async (req,res,next) => {
    try {
        const books = await Book.find().sort({createdAt: -1})
        res.json(books);        
    } 
    catch (err) {
        next(err)        
    }
}

//DELETE BOOK
export const deleteBook = async (req,res,next) => {
    try {
        const book = await Book.findByIdAndDelete(req.params.id);
        if(!book) {
            return res.status(404).json({message: 'Book not found'})
        }
        
        //image handaling
        if(book.image) {
            const filePath = path.join(process.cwd(), book.image);
            fs.unlink(filePath, (err) => {
                if(err) console.warn('Failed to delete image file:', err)
            })
        }
        res.json({message: 'Book deleted successfully.'})
    } 
    catch (err) {
        next(err);        
    }
}