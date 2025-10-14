/**
 * ContactInteractions Component
 * 
 * Form field focus animations, submit button effects, and success/error state transitions
 * Features hover effects and validation feedback animations
 * Based on detailed_animations.md specifications
 */

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { 
  ANIMATION_CONFIG, 
  createGsapContext, 
  getAnimationDuration
} from '../../lib/gsap/core';

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface ValidationErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

interface ContactInteractionsProps {
  /**
   * Form submission handler
   */
  onSubmit?: (formData: ContactFormData) => Promise<boolean>;
  
  /**
   * Enable field animations
   */
  fieldAnimations?: boolean;
  
  /**
   * Enable validation animations
   */
  validationAnimations?: boolean;
  
  /**
   * Enable success/error states
   */
  statusAnimations?: boolean;
  
  /**
   * Custom CSS classes
   */
  className?: string;
}

type FormStatus = 'idle' | 'loading' | 'success' | 'error';

interface FieldState {
  isFocused: boolean;
  hasValue: boolean;
  isValid: boolean;
  error?: string;
}

export const ContactInteractions: React.FC<ContactInteractionsProps> = ({
  onSubmit,
  fieldAnimations = true,
  validationAnimations = true,
  statusAnimations = true,
  className = ''
}) => {
  const formRef = useRef<HTMLFormElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const fieldRefs = useRef<Map<string, HTMLInputElement | HTMLTextAreaElement>>(new Map());
  const labelRefs = useRef<Map<string, HTMLLabelElement>>(new Map());
  const cleanupRef = useRef<(() => void) | null>(null);
  
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  
  const [fieldStates, setFieldStates] = useState<Map<string, FieldState>>(
    new Map([
      ['name', { isFocused: false, hasValue: false, isValid: true }],
      ['email', { isFocused: false, hasValue: false, isValid: true }],
      ['subject', { isFocused: false, hasValue: false, isValid: true }],
      ['message', { isFocused: false, hasValue: false, isValid: true }]
    ])
  );
  
  const [formStatus, setFormStatus] = useState<FormStatus>('idle');
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

  // Validate individual field
  const validateField = (fieldName: keyof ContactFormData, value: string): string | undefined => {
    switch (fieldName) {
      case 'name':
        if (!value.trim()) return 'Name is required';
        if (value.trim().length < 2) return 'Name must be at least 2 characters';
        break;
      case 'email':
        if (!value.trim()) return 'Email is required';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return 'Please enter a valid email address';
        break;
      case 'subject':
        if (!value.trim()) return 'Subject is required';
        if (value.trim().length < 5) return 'Subject must be at least 5 characters';
        break;
      case 'message':
        if (!value.trim()) return 'Message is required';
        if (value.trim().length < 10) return 'Message must be at least 10 characters';
        break;
      default:
        return undefined;
    }
    return undefined;
  };

  // Handle field focus
  const handleFieldFocus = (fieldName: string) => {
    setFieldStates(prev => {
      const newStates = new Map(prev);
      const currentState = newStates.get(fieldName);
      if (currentState) {
        newStates.set(fieldName, { ...currentState, isFocused: true });
      }
      return newStates;
    });

    // Animate label and field
    if (fieldAnimations) {
      const label = labelRefs.current.get(fieldName);
      const field = fieldRefs.current.get(fieldName);
      
      if (label) {
        gsap.to(label, {
          y: -25,
          scale: 0.85,
          color: '#22d3ee', // cyan-400
          duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
          ease: ANIMATION_CONFIG.eases.smooth
        });
      }
      
      if (field) {
        gsap.to(field, {
          borderColor: '#22d3ee', // cyan-400
          boxShadow: '0 0 0 2px rgba(34, 211, 238, 0.2)',
          duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
          ease: ANIMATION_CONFIG.eases.smooth
        });
      }
    }
  };

  // Handle field blur
  const handleFieldBlur = (fieldName: string, value: string) => {
    const error = validateField(fieldName as keyof ContactFormData, value);
    const hasValue = value.trim().length > 0;
    const isValid = !error;
    
    setFieldStates(prev => {
      const newStates = new Map(prev);
      newStates.set(fieldName, { 
        isFocused: false, 
        hasValue, 
        isValid,
        error 
      });
      return newStates;
    });

    setValidationErrors(prev => ({
      ...prev,
      [fieldName]: error
    }));

    // Animate label back if no value
    if (fieldAnimations) {
      const label = labelRefs.current.get(fieldName);
      const field = fieldRefs.current.get(fieldName);
      
      if (label && !hasValue) {
        gsap.to(label, {
          y: 0,
          scale: 1,
          color: '#9ca3af', // gray-400
          duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
          ease: ANIMATION_CONFIG.eases.smooth
        });
      }
      
      if (field) {
        gsap.to(field, {
          borderColor: isValid ? '#374151' : '#ef4444', // gray-700 or red-500
          boxShadow: isValid ? 'none' : '0 0 0 2px rgba(239, 68, 68, 0.2)',
          duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
          ease: ANIMATION_CONFIG.eases.smooth
        });
      }
    }

    // Show validation error animation
    if (validationAnimations && error) {
      const errorElement = formRef.current?.querySelector(`[data-error="${fieldName}"]`);
      if (errorElement) {
        gsap.fromTo(errorElement,
          { opacity: 0, y: -10, scale: 0.9 },
          { 
            opacity: 1, 
            y: 0, 
            scale: 1,
            duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
            ease: ANIMATION_CONFIG.eases.pop
          }
        );
      }
    }
  };

  // Handle form input change
  const handleInputChange = (fieldName: keyof ContactFormData, value: string) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
    
    // Update has value state
    setFieldStates(prev => {
      const newStates = new Map(prev);
      const currentState = newStates.get(fieldName);
      if (currentState) {
        newStates.set(fieldName, { 
          ...currentState, 
          hasValue: value.trim().length > 0 
        });
      }
      return newStates;
    });
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields
    const errors: ValidationErrors = {};
    Object.entries(formData).forEach(([key, value]) => {
      const error = validateField(key as keyof ContactFormData, value);
      if (error) {
        errors[key as keyof ContactFormData] = error;
      }
    });

    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      // Shake form on validation error
      if (validationAnimations && formRef.current) {
        gsap.to(formRef.current, {
          keyframes: [
            { x: -10 },
            { x: 10 },
            { x: -10 },
            { x: 10 },
            { x: 0 }
          ],
          duration: getAnimationDuration(0.5),
          ease: ANIMATION_CONFIG.eases.sharp
        });
      }
      return;
    }

    setFormStatus('loading');

    // Animate submit button loading state
    if (statusAnimations && submitButtonRef.current) {
      gsap.to(submitButtonRef.current, {
        scale: 0.95,
        duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
        ease: ANIMATION_CONFIG.eases.smooth
      });
    }

    try {
      const success = onSubmit ? await onSubmit(formData) : true;
      setFormStatus(success ? 'success' : 'error');
      
      if (success) {
        // Reset form on success
        setFormData({ name: '', email: '', subject: '', message: '' });
        setFieldStates(new Map([
          ['name', { isFocused: false, hasValue: false, isValid: true }],
          ['email', { isFocused: false, hasValue: false, isValid: true }],
          ['subject', { isFocused: false, hasValue: false, isValid: true }],
          ['message', { isFocused: false, hasValue: false, isValid: true }]
        ]));
        setValidationErrors({});
      }
    } catch (error) {
      setFormStatus('error');
    }

    // Reset button animation
    if (statusAnimations && submitButtonRef.current) {
      gsap.to(submitButtonRef.current, {
        scale: 1,
        duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
        ease: ANIMATION_CONFIG.eases.smooth
      });
    }

    // Reset status after delay
    setTimeout(() => setFormStatus('idle'), 3000);
  };

  // Animate status messages
  useEffect(() => {
    if (!statusAnimations || !statusRef.current || formStatus === 'idle') return;

    const cleanup = createGsapContext(() => {
      if (statusRef.current) {
        gsap.fromTo(statusRef.current,
          { opacity: 0, y: 20, scale: 0.9 },
          { 
            opacity: 1, 
            y: 0, 
            scale: 1,
            duration: getAnimationDuration(ANIMATION_CONFIG.durations.entrance),
            ease: ANIMATION_CONFIG.eases.pop
          }
        );
      }
    });

    return cleanup;
  }, [formStatus, statusAnimations]);

  // Form field component
  const FormField = ({ 
    name, 
    type = 'text', 
    placeholder, 
    as = 'input' 
  }: { 
    name: keyof ContactFormData; 
    type?: string; 
    placeholder: string; 
    as?: 'input' | 'textarea';
  }) => {
    const fieldState = fieldStates.get(name);
    const error = validationErrors[name];
    
    const commonProps = {
      ref: (el: HTMLInputElement | HTMLTextAreaElement | null) => {
        if (el) fieldRefs.current.set(name, el);
      },
      value: formData[name],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => 
        handleInputChange(name, e.target.value),
      onFocus: () => handleFieldFocus(name),
      onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => 
        handleFieldBlur(name, e.target.value),
      className: `
        w-full px-4 py-3 bg-gray-800/50 backdrop-blur-sm border-2 border-gray-700 
        rounded-lg text-white placeholder-transparent focus:outline-none transition-all duration-300
        ${error ? 'border-red-500' : ''}
      `,
      placeholder: ' ' // Hidden placeholder for label animation
    };

    return (
      <div className="relative">
        {as === 'textarea' ? (
          <textarea
            {...commonProps}
            rows={4}
            className={`${commonProps.className} resize-none`}
          />
        ) : (
          <input
            {...commonProps}
            type={type}
          />
        )}
        
        {/* Floating Label */}
        <label
          ref={(el) => {
            if (el) labelRefs.current.set(name, el);
          }}
          className={`
            absolute left-4 transition-all duration-300 pointer-events-none
            ${fieldState?.isFocused || fieldState?.hasValue 
              ? 'top-0 text-sm transform -translate-y-1/2 bg-gray-900 px-2' 
              : 'top-3 text-base'
            }
            ${error ? 'text-red-400' : 'text-gray-400'}
          `}
        >
          {placeholder}
        </label>

        {/* Error Message */}
        {error && (
          <div 
            data-error={name}
            className="mt-2 text-red-400 text-sm flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}
      </div>
    );
  };

  // Status message component
  const StatusMessage = () => {
    if (formStatus === 'idle') return null;

    const statusConfig = {
      loading: {
        message: 'Sending your message...',
        color: 'text-cyan-400',
        bg: 'bg-cyan-500/10',
        border: 'border-cyan-500/30',
        icon: (
          <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        )
      },
      success: {
        message: 'Message sent successfully! I\'ll get back to you soon.',
        color: 'text-green-400',
        bg: 'bg-green-500/10',
        border: 'border-green-500/30',
        icon: (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        )
      },
      error: {
        message: 'Failed to send message. Please try again later.',
        color: 'text-red-400',
        bg: 'bg-red-500/10',
        border: 'border-red-500/30',
        icon: (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        )
      }
    };

    const config = statusConfig[formStatus];

    return (
      <div
        ref={statusRef}
        className={`
          flex items-center gap-3 p-4 rounded-lg border backdrop-blur-sm
          ${config.color} ${config.bg} ${config.border}
        `}
      >
        {config.icon}
        <span className="font-medium">{config.message}</span>
      </div>
    );
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
      }
    };
  }, []);

  return (
    <div className={`w-full max-w-2xl mx-auto ${className}`}>
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
        {/* Name and Email Row */}
        <div className="grid md:grid-cols-2 gap-6">
          <FormField name="name" placeholder="Your Name" />
          <FormField name="email" type="email" placeholder="Your Email" />
        </div>

        {/* Subject */}
        <FormField name="subject" placeholder="Subject" />

        {/* Message */}
        <FormField name="message" placeholder="Your Message" as="textarea" />

        {/* Submit Button */}
        <button
          ref={submitButtonRef}
          type="submit"
          disabled={formStatus === 'loading'}
          className={`
            w-full py-4 px-6 rounded-lg font-semibold text-white transition-all duration-300
            bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700
            disabled:opacity-50 disabled:cursor-not-allowed
            transform hover:scale-105 active:scale-95
            shadow-lg hover:shadow-xl hover:shadow-cyan-500/25
          `}
        >
          {formStatus === 'loading' ? 'Sending...' : 'Send Message'}
        </button>

        {/* Status Message */}
        <StatusMessage />
      </form>
    </div>
  );
};

export default ContactInteractions;