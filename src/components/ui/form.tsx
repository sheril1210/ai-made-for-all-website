"use client"

import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"
import { Slot } from "@radix-ui/react-slot"
import {
  Controller,
  FormProvider,
  useFormContext,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form"

import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2 } from "lucide-react"

const Form = FormProvider

type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> = {
  name: TName
}

const FormFieldContext = React.createContext<FormFieldContextValue | null>(null)

const FormField = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
>({
  ...props
}: ControllerProps<TFieldValues, TName>) => {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  )
}

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext)
  const itemContext = React.useContext(FormItemContext)
  const { getFieldState, formState } = useFormContext()

  if (!fieldContext) {
    throw new Error("useFormField should be used within <FormField>")
  }

  if (!itemContext) {
    throw new Error("useFormField should be used within <FormItem>")
  }

  const fieldState = getFieldState(fieldContext.name, formState)

  const { id } = itemContext

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  }
}

type FormItemContextValue = {
  id: string
}

const FormItemContext = React.createContext<FormItemContextValue | null>(null)

const FormItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const id = React.useId()

  return (
    <FormItemContext.Provider value={{ id }}>
      <div ref={ref} className={cn("space-y-2", className)} {...props} />
    </FormItemContext.Provider>
  )
})
FormItem.displayName = "FormItem"

const FormLabel = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & { required?: boolean }
>(({ className, required, ...props }, ref) => {
  const { error, formItemId } = useFormField()

  return (
    <Label
      ref={ref}
      className={cn(error && "text-destructive font-bold", className)}
      htmlFor={formItemId}
      {...props}
    >
      {props.children}
      {required && (
        <span className="text-destructive ml-1" aria-hidden="true" title="Required">
          *
        </span>
      )}
    </Label>
  )
})
FormLabel.displayName = "FormLabel"

const FormControl = React.forwardRef<
  React.ElementRef<typeof Slot>,
  React.ComponentPropsWithoutRef<typeof Slot>
>(({ ...props }, ref) => {
  const { error, formItemId, formDescriptionId, formMessageId } = useFormField()

  return (
    <Slot
      ref={ref}
      id={formItemId}
      aria-describedby={
        !error
          ? `${formDescriptionId}`
          : `${formDescriptionId} ${formMessageId}`
      }
      aria-invalid={!!error}
      {...props}
    />
  )
})
FormControl.displayName = "FormControl"

const FormDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
  const { formDescriptionId } = useFormField()

  return (
    <p
      ref={ref}
      id={formDescriptionId}
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
})
FormDescription.displayName = "FormDescription"

const FormMessage = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement> & { success?: string | boolean }
>(({ className, children, success, ...props }, ref) => {
  const { error, formMessageId } = useFormField()
  
  // If there's an error, use the error message.
  // Otherwise, if success is a string, use it as the message.
  // Otherwise, use children.
  const body = error 
    ? String(error?.message ?? "") 
    : (typeof success === 'string' ? success : children)

  if (!body) {
    return null
  }

  const isSuccess = !error && !!success

  return (
    <p
      ref={ref}
      id={formMessageId}
      role="alert"
      aria-live={error ? "assertive" : "polite"}
      className={cn(
        "text-sm font-medium flex items-center gap-1.5",
        error ? "text-destructive" : isSuccess ? "text-green-600" : "text-muted-foreground",
        className
      )}
      {...props}
    >
      {error && <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />}
      {isSuccess && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
      {body}
    </p>
  )
})
FormMessage.displayName = "FormMessage"

const FormErrorSummary = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { formState: { errors, submitCount, isSubmitting } } = useFormContext()
  const internalRef = React.useRef<HTMLDivElement>(null)
  
  const errorEntries = Object.entries(errors)
  
  React.useEffect(() => {
    if (submitCount > 0 && errorEntries.length > 0 && !isSubmitting) {
      internalRef.current?.focus()
    }
  }, [submitCount, isSubmitting, errorEntries.length])

  if (errorEntries.length === 0) return null

  return (
    <Alert
      variant="destructive"
      ref={(node) => {
        // Handle merged refs
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
        // @ts-ignore
        internalRef.current = node
      }}
      className={cn("mb-6 focus:ring-2 focus:ring-destructive focus:ring-offset-2 outline-none", className)}
      tabIndex={-1}
      role="alert"
      aria-live="assertive"
      {...props}
    >
      <AlertCircle className="h-4 w-4" />
      <AlertTitle className="font-bold">
        There are {errorEntries.length} {errorEntries.length === 1 ? 'error' : 'errors'} in this form
      </AlertTitle>
      <AlertDescription>
        <p className="mb-2">Please correct the following:</p>
        <ul className="list-disc pl-5 space-y-1">
          {errorEntries.map(([name, error]) => (
            <li key={name}>
              <button
                type="button"
                onClick={() => {
                  const element = document.getElementsByName(name)[0] || document.getElementById(name)
                  if (!element) {
                    // Try to find the form item by ID if it's standard shadcn
                    // This is a bit of a guess but often works if we can find the label or container
                  }
                  element?.focus()
                  element?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                }}
                className="text-sm underline hover:no-underline text-left font-medium"
              >
                <span className="capitalize">{name.replace(/([A-Z])/g, ' $1').trim()}</span>: {error?.message as string}
              </button>
            </li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  )
})
FormErrorSummary.displayName = "FormErrorSummary"

export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
  FormErrorSummary,
}
