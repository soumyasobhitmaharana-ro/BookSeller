import React, { useState, useEffect } from 'react'
import { styles } from '../assets/dummyStyles'
import axios from 'axios'
import { BookPlus, Star } from "lucide-react";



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
    const fileInputRef = React.useRef(null);

    // Cleanup object URL on unmount or when preview changes
    useEffect(() => {
        return () => {
            if (formData.preview && formData.preview.startsWith('blob:')) {
                URL.revokeObjectURL(formData.preview);
            }
        };
    }, [formData.preview]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({type: null, text: null});

        // Validate required fields
        if (!formData.title.trim()) {
            setMessage({type: 'error', text: 'Please enter a book title.'});
            setLoading(false);
            return;
        }

        if (!formData.author.trim()) {
            setMessage({type: 'error', text: 'Please enter an author name.'});
            setLoading(false);
            return;
        }

        if (!formData.price || parseFloat(formData.price) <= 0) {
            setMessage({type: 'error', text: 'Please enter a valid price.'});
            setLoading(false);
            return;
        }

        if (!formData.image) {
            setMessage({type: 'error', text: 'Please select a cover image.'});
            setLoading(false);
            return;
        }

        // Create FormData and append all fields
        const payload = new FormData();
        payload.append('title', formData.title.trim());
        payload.append('author', formData.author.trim());
        payload.append('price', formData.price.toString());
        payload.append('rating', formData.rating.toString());
        payload.append('category', formData.category);
        payload.append('description', formData.description.trim() || '');
        payload.append('image', formData.image);

        try {
            // Axios will automatically set Content-Type to multipart/form-data with boundary
            // Do NOT manually set Content-Type header when using FormData
            const response = await axios.post(`${API_BASE}/api/book`, payload, {
                headers: {
                    // Let axios set Content-Type automatically for FormData
                },
                maxContentLength: Infinity,
                maxBodyLength: Infinity,
            });

            // Clear previous preview URL before resetting
            if (formData.preview && formData.preview.startsWith('blob:')) {
                URL.revokeObjectURL(formData.preview);
            }

            // Reset form
            setFormData(initialFormData);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }

            setMessage({
                type: 'success', 
                text: response.data?.message || 'Book added successfully!'
            });

            // Clear success message after 5 seconds
            setTimeout(() => {
                setMessage({type: null, text: null});
            }, 5000);

        } catch (err) {
            console.error('AddBook error:', err);
            console.error('Error response:', err.response?.data);
            console.error('Error status:', err.response?.status);
            
            let errorMessage = 'Failed to add book.';
            
            if (err.response?.data?.message) {
                errorMessage = err.response.data.message;
            } else if (err.response?.status === 400) {
                errorMessage = 'Invalid data. Please check all fields and try again.';
            } else if (err.response?.status === 413) {
                errorMessage = 'Image file is too large. Please choose a smaller image.';
            } else if (err.response?.status === 0 || err.message === 'Network Error') {
                errorMessage = 'Network error. Please check if the backend server is running.';
            } else if (err.message) {
                errorMessage = `Error: ${err.message}`;
            }

            setMessage({
                type: 'error',
                text: errorMessage
            });
        } finally {
            setLoading(false);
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

        // Revoke previous object URL if it exists
        if (formData.preview && formData.preview.startsWith('blob:')) {
            URL.revokeObjectURL(formData.preview);
        }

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
            {/* ForM */}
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
                            <div className={styles.starContainer}>
                                {[1,2,3,4,5].map(starValue => (
                                    <button key={starValue} type="button"
                                    onClick={() => handleStarClick(starValue)}
                                    onMouseEnter={() => setHoverRating(starValue)}
                                    aria-label={`Rate ${starValue} star${starValue !== 1 ? 's' : ''}`}>
                                        <Star className={` w-5 h-5 ${
                                            (hoverRating || formData.rating) >= starValue
                                            ?styles.starFilled
                                            :styles.starEmpty
                                        }`}
                                        />
                                    </button>
                                ))}
                            </div>
                            <p className={styles.ratingText}>
                                {formData.rating} Star{formData.rating !== 1 ? "s" : ""} 
                            </p>
                        </div>
                     </div>
                       <div className={styles.formItem}>
                        <label className={styles.formLabel}>Category</label>
                        <select name="category" value={formData.category} onChange={handleChange} className={styles.formInput}>
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                        </div>
                        <div className={styles.formItem}>
                            <label className={styles.formLabel}>Cover Image</label>
                            <input 
                                type="file" 
                                accept="image/*" 
                                onChange={handleImageChange} 
                                className={styles.formInput}
                                ref={fileInputRef}
                                required
                            />
                            {formData.image && (
                                <p className="text-sm text-gray-500 mt-1">
                                    Selected: {formData.image.name}
                                </p>
                            )}
                        </div>
                        <div className={`${styles.formItem} md:col-span-2`}>
                            <label className={styles.formLabel}>Description</label>
                            <textarea name="description" value={formData.description} onChange={handleChange} rows='4' className={styles.formTextarea}
                            placeholder="Enter book Description"></textarea>
                        </div>
                </div>

                {formData.preview && (
                    <div className={styles.previewContainer}>
                        <h3 className={styles.previewTitle}>Cover Preview</h3>
                        <img src={formData.preview} alt="Image" className={styles.previewImg} />
                    </div>
                )}

                {message.text && (
                    <div className={`mt-4 p-4 rounded-lg ${
                        message.type === 'success' 
                            ? 'bg-green-50 border border-green-200 text-green-800' 
                            : 'bg-red-50 border border-red-200 text-red-800'
                    }`}>
                        <p className="font-medium">{message.text}</p>
                    </div>
                )}

                <div className={styles.submitContainer}>
                    <button
                    disabled={loading}  
                    type="submit" 
                    className={`${styles.submitButton} ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                        <BookPlus className=" w-5 h-5" />
                        <span>{loading ? 'Adding Book...' : 'Add Book to Collection'}</span>
                    </button>
                </div>
            </form>
        </div>        
    </div>
  )
}

export default AddBook;