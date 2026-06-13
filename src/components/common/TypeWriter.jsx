import { useState, useEffect, useRef } from 'react';

export default function TypeWriter({
  words = [],
  typingSpeed = 90,
  deletingSpeed = 50,
  pauseTime = 2200,
  className = '',
  cursorClassName = '',
}) {
  const [text, setText] = useState('');
  const [wordIndex, setWordIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (!words.length) return;

    const currentWord = words[wordIndex % words.length];

    const handleType = () => {
      if (!isDeleting) {
        // Typing
        if (text.length < currentWord.length) {
          timeoutRef.current = setTimeout(() => {
            setText(currentWord.slice(0, text.length + 1));
          }, typingSpeed + Math.random() * 40);
        } else {
          // Pause then start deleting
          timeoutRef.current = setTimeout(() => {
            setIsDeleting(true);
          }, pauseTime);
        }
      } else {
        // Deleting
        if (text.length > 0) {
          timeoutRef.current = setTimeout(() => {
            setText(currentWord.slice(0, text.length - 1));
          }, deletingSpeed);
        } else {
          setIsDeleting(false);
          setWordIndex((prev) => prev + 1);
        }
      }
    };

    handleType();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [text, isDeleting, wordIndex, words, typingSpeed, deletingSpeed, pauseTime]);

  return (
    <span className={className}>
      {text}
      <span className={`aw-typing-cursor ${cursorClassName}`}>|</span>
    </span>
  );
}
