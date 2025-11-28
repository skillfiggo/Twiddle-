import React, { useState } from 'react'
import Button from './Button'
import { Sparkles, BarChart2, HelpCircle, Image, Plus, X } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../contexts/AuthContext'

const CreatePostWidget = ({ onPost }) => {
    const [newWish, setNewWish] = useState('')
    const [selectedImage, setSelectedImage] = useState(null)
    const [postType, setPostType] = useState('wish') // 'wish', 'poll', 'quiz'
    const [pollOptions, setPollOptions] = useState(['', ''])
    const [quizOptions, setQuizOptions] = useState(['', ''])
    const [correctAnswer, setCorrectAnswer] = useState(0)

    const { user } = useAuth()
    const [loading, setLoading] = useState(false)

    const handleImageChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0]
            const reader = new FileReader()
            reader.onload = (e) => {
                setSelectedImage(e.target.result)
            }
            reader.readAsDataURL(file)
        }
    }

    const handlePost = async () => {
        if (!newWish.trim() || !user) return

        setLoading(true)
        try {
            const newPost = {
                user_id: user.id,
                content: newWish,
                type: postType,
                image_url: selectedImage, // Storing base64 for now, ideally use Supabase Storage
                poll_options: postType === 'poll' ? pollOptions.filter(o => o.trim()).map(o => ({ text: o, votes: 0 })) : null,
                quiz_options: postType === 'quiz' ? quizOptions.filter(o => o.trim()) : null,
                correct_answer: postType === 'quiz' ? correctAnswer : null
            }

            const { data, error } = await supabase
                .from('posts')
                .insert([newPost])
                .select()

            if (error) throw error

            if (onPost && data && data.length > 0) {
                try {
                    onPost(data[0])
                } catch (callbackError) {
                    console.error('Error in onPost callback:', callbackError)
                }
            }

            // Reset state
            setNewWish('')
            setSelectedImage(null)
            setPollOptions(['', ''])
            setQuizOptions(['', ''])
            setCorrectAnswer(0)
            setPostType('wish')
        } catch (error) {
            console.error('Error creating post:', error)
            alert('Failed to create post. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{
            background: 'var(--color-card-bg)',
            borderRadius: '20px',
            padding: '20px',
            border: '1px solid var(--color-border)',
            marginBottom: '2rem',
            boxShadow: 'var(--shadow-card)'
        }}>
            {/* Post Type Tabs */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
                <button
                    onClick={() => setPostType('wish')}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        padding: '8px 12px',
                        fontWeight: '600',
                        color: postType === 'wish' ? 'var(--color-primary)' : 'var(--color-text-muted)',
                        cursor: 'pointer',
                        borderBottom: postType === 'wish' ? '2px solid var(--color-primary)' : '2px solid transparent'
                    }}
                >
                    <Sparkles size={16} style={{ display: 'inline', marginRight: '5px' }} /> Wish
                </button>
                <button
                    onClick={() => setPostType('poll')}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        padding: '8px 12px',
                        fontWeight: '600',
                        color: postType === 'poll' ? 'var(--color-primary)' : 'var(--color-text-muted)',
                        cursor: 'pointer',
                        borderBottom: postType === 'poll' ? '2px solid var(--color-primary)' : '2px solid transparent'
                    }}
                >
                    <BarChart2 size={16} style={{ display: 'inline', marginRight: '5px' }} /> Poll
                </button>
                <button
                    onClick={() => setPostType('quiz')}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        padding: '8px 12px',
                        fontWeight: '600',
                        color: postType === 'quiz' ? 'var(--color-primary)' : 'var(--color-text-muted)',
                        cursor: 'pointer',
                        borderBottom: postType === 'quiz' ? '2px solid var(--color-primary)' : '2px solid transparent'
                    }}
                >
                    <HelpCircle size={16} style={{ display: 'inline', marginRight: '5px' }} /> Quiz
                </button>
            </div>

            <textarea
                value={newWish}
                onChange={(e) => setNewWish(e.target.value)}
                placeholder={postType === 'wish' ? "I wish to..." : "Ask a question..."}
                rows={3}
                style={{
                    width: '100%',
                    background: 'var(--color-input-bg)',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '15px',
                    color: 'var(--color-text)',
                    fontSize: '1.1rem',
                    marginBottom: '1rem',
                    resize: 'none',
                    fontFamily: 'inherit'
                }}
            />
            {postType === 'wish' && selectedImage && (
                <div style={{ marginBottom: '1rem', position: 'relative' }}>
                    <img src={selectedImage} alt="Selected" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '12px' }} />
                    <button
                        onClick={() => setSelectedImage(null)}
                        style={{
                            position: 'absolute',
                            top: '10px',
                            right: '10px',
                            background: 'rgba(0,0,0,0.5)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '50%',
                            width: '24px',
                            height: '24px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <X size={14} />
                    </button>
                </div>
            )}

            {postType === 'poll' && (
                <div style={{ marginBottom: '1rem' }}>
                    {pollOptions.map((option, index) => (
                        <input
                            key={index}
                            type="text"
                            placeholder={`Option ${index + 1}`}
                            value={option}
                            onChange={(e) => {
                                const newOptions = [...pollOptions]
                                newOptions[index] = e.target.value
                                setPollOptions(newOptions)
                            }}
                            style={{
                                width: '100%',
                                padding: '10px',
                                marginBottom: '0.5rem',
                                borderRadius: '8px',
                                border: '1px solid var(--color-border)',
                                background: 'var(--color-input-bg)'
                            }}
                        />
                    ))}
                    <button
                        onClick={() => setPollOptions([...pollOptions, ''])}
                        style={{ color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600' }}
                    >
                        + Add Option
                    </button>
                </div>
            )}

            {postType === 'quiz' && (
                <div style={{ marginBottom: '1rem' }}>
                    {quizOptions.map((option, index) => (
                        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
                            <input
                                type="radio"
                                name="correctAnswer"
                                checked={correctAnswer === index}
                                onChange={() => setCorrectAnswer(index)}
                            />
                            <input
                                type="text"
                                placeholder={`Option ${index + 1}`}
                                value={option}
                                onChange={(e) => {
                                    const newOptions = [...quizOptions]
                                    newOptions[index] = e.target.value
                                    setQuizOptions(newOptions)
                                }}
                                style={{
                                    flex: 1,
                                    padding: '10px',
                                    borderRadius: '8px',
                                    border: '1px solid var(--color-border)',
                                    background: 'var(--color-input-bg)'
                                }}
                            />
                        </div>
                    ))}
                    <button
                        onClick={() => setQuizOptions([...quizOptions, ''])}
                        style={{ color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600' }}
                    >
                        + Add Option
                    </button>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    {postType === 'wish' && (
                        <>
                            <input
                                type="file"
                                id="wish-image"
                                accept="image/*"
                                onChange={handleImageChange}
                                style={{ display: 'none' }}
                            />
                            <label htmlFor="wish-image" style={{ cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <Image size={20} />
                            </label>
                        </>
                    )}
                </div>
                <Button onClick={handlePost} style={{ padding: '8px 20px', borderRadius: '12px' }}>
                    <Plus size={18} /> Post
                </Button>
            </div>
        </div>
    )
}

export default CreatePostWidget
