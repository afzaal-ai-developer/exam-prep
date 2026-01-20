"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChevronRight } from "lucide-react"
import Image from "next/image"

export default function SignUpRolePage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b bg-background sticky top-0 z-50">
        <Link href="/" className="text-2xl font-bold text-primary">
          Ilm Dost
        </Link>
        <div className="flex gap-4">
          <Button variant="ghost" asChild className="text-primary hover:text-primary/90 hover:bg-primary/10">
            <Link href="/auth/login">Login</Link>
          </Button>
          <Button asChild>
            <Link href="/auth/sign-up">Sign up</Link>
          </Button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-6 md:py-12">
          <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            {/* Left Side */}
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight">
                  Ilm Dost boosts scores!
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Ace your exams with Ilm Dost! Personalized study plans, AI tutoring, and progress tracking at your
                  fingertips.
                </p>
              </div>
              
              {/* Image Section */}
              <div className="relative aspect-square w-full max-w-md mx-auto md:mx-0">
                 <div className="absolute inset-0 flex items-center justify-center">
                    <Image 
                      src="/boost-scores.png" 
                      alt="Students learning and boosting scores" 
                      width={500} 
                      height={500}
                      className="object-contain"
                      priority
                    />
                 </div>
              </div>
            </div>

            {/* Right Side */}
            <div className="space-y-8 md:pl-12">
              <h2 className="text-3xl font-bold text-foreground">
                Start learning today by signing up!
              </h2>
              <div className="flex flex-col gap-4">
                <RoleButton 
                  href="/auth/sign-up/student" 
                  label="I'm a learner" 
                />
                <RoleButton 
                  href="#" // Placeholder for teacher sign up
                  label="I'm a teacher" 
                />
                <RoleButton 
                  href="#" // Placeholder for parent sign up
                  label="I'm a parent" 
                />
              </div>
            </div>
          </div>
        </section>



        {/* Why Ilm Dost Works Section */}
        <section className="py-8 md:py-12 bg-muted/10">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 text-foreground font-serif">Why Ilm Dost works</h2>
            
            <div className="grid md:grid-cols-3 gap-12 max-w-6xl mx-auto">
              {/* Feature 1 */}
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="relative w-40 h-40 mb-2">
                   <Image 
                     src="/personalized_learning_icon.png"
                     alt="Personalized learning"
                     fill
                     className="object-contain"
                   />
                </div>
                <h3 className="text-xl font-bold text-foreground">Personalized learning</h3>
                <p className="text-muted-foreground leading-relaxed max-w-xs">
                  Students practice at their own pace, first filling in gaps in their understanding and then accelerating their learning.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="flex flex-col items-center text-center space-y-4">
                 <div className="relative w-40 h-40 mb-2">
                   <Image 
                     src="/trusted_content_icon.png"
                     alt="Trusted Content"
                     fill
                     className="object-contain"
                   />
                </div>
                <h3 className="text-xl font-bold text-foreground">Trusted Content</h3>
                <p className="text-muted-foreground leading-relaxed max-w-xs">
                  Reliable and structured learning resources designed to support student success.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="flex flex-col items-center text-center space-y-4">
                 <div className="relative w-40 h-40 mb-2">
                   <Image 
                     src="/empower_teachers_icon.png"
                     alt="Tools to Empower Educators"
                     fill
                     className="object-contain"
                   />
                </div>
                <h3 className="text-xl font-bold text-foreground">Tools to Empower Educators</h3>
                <p className="text-muted-foreground leading-relaxed max-w-xs">
                  Ilm Dost helps educators identify students’ weak areas, monitor performance, and support learning through data-driven insights.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Teachers Section */}
        <section className="py-8 md:py-12 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
              {/* Left Side - Image */}
              <div className="order-last md:order-first relative">
                 <div className="relative aspect-square w-full max-w-md mx-auto">
                    <Image 
                      src="/faces_collage_2@2x.png" 
                      alt="Happy students collage" 
                      width={600} 
                      height={600}
                      className="object-contain"
                    />
                 </div>
              </div>

              {/* Right Side - Content */}
              <div className="space-y-6">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif leading-tight">
                  Differentiate your classroom and engage every student.
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  We empower teachers to support their entire classroom. 90% of teachers who have used Ilm Dost have found us effective.
                </p>
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground text-lg px-8 py-6 h-auto">
                  <Link href="/auth/sign-up/teacher">Teachers, start here</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Learners Section */}
        <section className="py-8 md:py-12 bg-muted/10">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
              {/* Left Side - Content */}
              <div className="space-y-6 text-center md:text-left">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif leading-tight">
                  You can learn anything.
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Build a deep, solid understanding in computer, Physics, and more.
                </p>
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground text-lg px-8 py-6 h-auto">
                  <Link href="/auth/sign-up/student">Learners, start here</Link>
                </Button>
              </div>

              {/* Right Side - Image */}
              <div className="relative">
                 <div className="relative aspect-square w-full max-w-md mx-auto">
                    <Image 
                      src="/laptop_collage@2x.png" 
                      alt="Laptop with learning materials" 
                      width={600} 
                      height={600}
                      className="object-contain"
                    />
                 </div>
              </div>
            </div>
          </div>
        </section>

        {/* Join Ilm Dost Today Section */}
        <section className="py-6 md:py-12 bg-background">
          <div className="container mx-auto px-4 flex flex-col items-center text-center space-y-8">
            <h2 className="text-4xl md:text-5xl font-serif text-foreground tracking-tight">
              Join Ilm Dost today
            </h2>
            <div className="flex flex-col gap-4 w-full max-w-xs">
              <Button asChild className="w-full h-14 text-lg font-medium bg-[#554AF0] hover:bg-[#453AC0] text-white rounded-md shadow-sm">
                <Link href="/auth/sign-up/student">Learner</Link>
              </Button>
              <Button asChild className="w-full h-14 text-lg font-medium bg-[#554AF0] hover:bg-[#453AC0] text-white rounded-md shadow-sm">
                <Link href="#">Teacher</Link>
              </Button>
              <Button asChild className="w-full h-14 text-lg font-medium bg-[#554AF0] hover:bg-[#453AC0] text-white rounded-md shadow-sm">
                <Link href="#">Parent</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

function RoleButton({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between p-6 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-all duration-200"
    >
      <span className="text-lg font-medium text-primary">{label}</span>
      <ChevronRight className="h-5 w-5 text-primary/60 group-hover:text-primary group-hover:translate-x-1 transition-all" />
    </Link>
  )
}