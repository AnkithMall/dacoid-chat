import { useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "../components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "../components/ui/dialog"
import { Input } from "../components/ui/input"
import { toast } from "@/hooks/use-toast"
import api from '@/api/axios';

export function WaitlistButton() {
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    website: "",
  })

  const [errors, setErrors] = useState({})

  const validate = () => {
    const newErrors = {}
    if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters."
    }
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address."
    }
    if (formData.website && !/^https?:\/\/\S+\.\S+/.test(formData.website)) {
      newErrors.website = "Please enter a valid URL."
    }
    return newErrors
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors({})
    setIsSubmitting(true)

    try {
      const response = await api.post(`/waitlist`, {
        name: formData.name,
        email: formData.email,
        website: formData.website || null,
      })

      if (response.data.success) {
        setIsSuccess(true)
        toast({
          title: "Success!",
          description: "You've been added to the waitlist.",
        })

        setTimeout(() => {
          setFormData({ name: "", email: "", website: "" })
          setIsSuccess(false)
          setOpen(false)
        }, 2000)
      } else {
        throw new Error(response.data.message || 'Something went wrong')
      }
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: "Error",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Join waitlist</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Join our waitlist</DialogTitle>
          <DialogDescription>Sign up to get early access to our platform.</DialogDescription>
        </DialogHeader>

        <DialogClose asChild>
          <button className="absolute  right-3 text-gray-500 hover:text-gray-800 focus:outline-none">
            <span className="text-3xl">&times;</span>
          </button>
        </DialogClose>

        {isSuccess ? (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <div className="mb-4 rounded-full bg-green-100 p-3">
              <svg
                className="h-6 w-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-medium">Thank you for joining!</h3>
            <p className="text-sm text-muted-foreground">We'll notify you when we launch.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Name</label>
              <Input name="name" placeholder="John Doe" value={formData.name} onChange={handleChange} />
              {errors.name && <p className="text-sm text-red-500 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium">Email</label>
              <Input name="email" placeholder="john@example.com" value={formData.email} onChange={handleChange} />
              {errors.email && <p className="text-sm text-red-500 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium">Website (optional)</label>
              <Input name="website" placeholder="https://example.com" value={formData.website} onChange={handleChange} />
              <p className="text-sm text-muted-foreground">Your company or personal website</p>
              {errors.website && <p className="text-sm text-red-500 mt-1">{errors.website}</p>}
            </div>

            <DialogFooter>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Submitting..." : "Submit"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function NavigationButtons({ user }) {
  return user ? (
    <Link to="/chatbot">
      <Button>Go to Dashboard</Button>
    </Link>
  ) : (
    <WaitlistButton />
  )
}
