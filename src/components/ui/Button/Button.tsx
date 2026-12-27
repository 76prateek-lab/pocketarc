import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { buttonClass, type ButtonLook } from './buttonClass'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ButtonLook

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, size, type = 'button', variant, ...props }, ref,
) {
  return <button ref={ref} type={type} className={buttonClass({ size, variant }, className)} {...props} />
})
