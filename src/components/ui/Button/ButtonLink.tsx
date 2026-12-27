import { Link, type LinkProps } from 'react-router-dom'
import { buttonClass, type ButtonLook } from './buttonClass'

/** Goes somewhere, but looks like a button. */
export function ButtonLink({ className, size, variant, ...props }: LinkProps & ButtonLook) {
  return <Link className={buttonClass({ size, variant }, typeof className === 'string' ? className : undefined)} {...props}/>
}
