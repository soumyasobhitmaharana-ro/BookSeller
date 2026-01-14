import React, { useState } from 'react'
import { styles } from '../assets/dummyStyles'
import axios from 'axios'

  const initialFormData = {
    title: "",
    author: "",
    price: "",
    image: null,
    rating: 4,
    category: "Fiction",
    description: "",
    preview: "",
  };

  const categories = [
    "Fiction", "Non-Fiction", "Mystery", "Sci-Fi", 
    "Biography", "Self-Help", "Thriller"
  ];

  const API_BASE = 'http://localhost:4000'

const AddBook = () => {
    const [formData, setFormData] = useState(initialFormData);
    const [hoverRating, setHoverRating] = useState(0);
    const [loading, setLoading] = useState(false);

    const [message, setMessage] = useState({type: null, text: null});

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({type: null, text: null});

        const payload = new FormData();
        Object.entries(formData).forEach(([key, value]) => {
            if(key !== 'preview' && value !== null) payload.append(key, value);
        });

        try {
            await axios.post(`${API_BASE}/api/book`, payload);
            setMessage({type: 'success', text: 'Book added successfully!'});
            setFormData(initialFormData);
        } catch (err) {
            console.error('AddBooks error response:', err.response?.data,err);
            setMessage ({
                type:'error',
                text:err.response?.data?.message || 'Failed to add book.'
            });
        }

        finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData(prev => ({...prev, [name]: value}));
    }

    // IMAGE HANDLING
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if(!file) return;

        setFormData(prev => ({
            ...prev,
            image: file,
            preview: URL.createObjectURL(file)
        }))
    }

    // STARS RATING
    const handleStarClick = (rating) => {
        setFormData(prev => ({...prev, rating}))
    }
  return (
    <div className={styles.addBooksPage}>
        <div className={styles.addBooksContainer}>
            <div className={styles.headerContainer}>
                <div>
                    <h1 className={styles.headerTitle}>Add New Book</h1>
                    <p className={styles.headerSubtitle}>
                        Fill in the details to add a new book to you store.
                    </p>
                </div>
            </div>
            {/* Form */}
            <form onSubmit={handleSubmit} className={styles.formContainer}>
                <div className={styles.formGrid}>
                    <div className={styles.formItem}>
                        <label className={styles.formLabel}>Book Title</label>
                        <input name="title" value={formData.title} onChange={handleChange} className={styles.formInput}
                        placeholder="Enter book title" 
                        required
                        />
                    </div>
                      <div className={styles.formItem}>
                        <label className={styles.formLabel}>Author</label>
                        <input name="author" value={formData.author} onChange={handleChange} className={styles.formInput}
                        placeholder="Enter book author" 
                        required
                        />
                    </div>
                      <div className={styles.formItem}>
                        <label className={styles.formLabel}>Price(₹)</label>
                        <input type= "number" name="price" value={formData.price} onChange={handleChange} className={styles.formInput}
                        placeholder="Enter price" 
                        required
                        />
                    </div>
                     <div className={styles.formItem}>
                        <label className={styles.formLabel}>Rating</label>
                        <div className={styles.ratingContainer}>
                            <div className={styles.starsContainer}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => handleStarClick(star)}
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        className={star <= (hoverRating || formData.rating) ? styles.starFilled : styles.starEmpty}
                                    >
                                        ★
                                    </button>
                                ))}
                            </div>
                        </div>
                     </div>
                     <div className={styles.formItem}>
                        <label className={styles.formLabel}>Category</label>
                        <select name="category" value={formData.category} onChange={handleChange} className={styles.formInput} required>
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                     </div>
                     <div className={styles.formItem}>
                        <label className={styles.formLabel}>Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} className={styles.formTextarea}
                        placeholder="Enter book description" 
                        rows="4"
                        required
                        />
                     </div>
                     <div className={styles.formItem}>
                        <label className={styles.formLabel}>Book Cover Image</label>
                        <input type="file" accept="image/*" onChange={handleImageChange} className={styles.formInput} required />
                        {formData.preview && (
                            <div className={styles.previewContainer}>
                                <p className={styles.previewTitle}>Preview:</p>
                                <div className={styles.previewImage}>
                                    <img src={formData.preview} alt="Preview" className={styles.previewImg} />
                                </div>
                            </div>
                        )}
                     </div>
                </div>
                {message.text && (
                    <div className={`${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'} p-3 rounded-lg mb-4`}>
                        {message.text}
                    </div>
                )}
                <div className={styles.submitContainer}>
                    <button type="submit" disabled={loading} className={styles.submitButton}>
                        {loading ? 'Adding...' : 'Add Book'}
                    </button>
                </div>
            </form>
        </div>        
    </div>
  )
}

export default AddBook;







