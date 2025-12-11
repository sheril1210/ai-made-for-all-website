"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export default function TestComponentsPage() {
  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">shadcn/ui Component Test Page</h1>

      <div className="space-y-8">
        {/* Button Component Test */}
        <section data-testid="button-section">
          <h2 className="text-2xl font-semibold mb-4">Button Component</h2>
          <div className="flex flex-wrap gap-4">
            <Button variant="default" data-testid="button-default">
              Default Button
            </Button>
            <Button variant="secondary" data-testid="button-secondary">
              Secondary Button
            </Button>
            <Button variant="outline" data-testid="button-outline">
              Outline Button
            </Button>
            <Button variant="ghost">Ghost Button</Button>
            <Button variant="link">Link Button</Button>
            <Button variant="destructive">Destructive Button</Button>
          </div>
        </section>

        {/* Card Component Test */}
        <section data-testid="card-section">
          <h2 className="text-2xl font-semibold mb-4">Card Component</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card data-testid="card-1">
              <CardHeader>
                <CardTitle>Welcome Card</CardTitle>
                <CardDescription>
                  This is a test card using shadcn/ui components
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p>Cards provide a flexible container for content.</p>
              </CardContent>
              <CardFooter>
                <Button>Learn More</Button>
              </CardFooter>
            </Card>

            <Card data-testid="card-2">
              <CardHeader>
                <CardTitle>Feature Card</CardTitle>
                <CardDescription>
                  Demonstrating warm color palette
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-primary">Blue primary color</p>
                <p className="text-secondary">Green secondary color</p>
                <p className="text-accent">Orange accent color</p>
              </CardContent>
            </Card>

            <Card data-testid="card-3">
              <CardHeader>
                <CardTitle>Interactive Card</CardTitle>
                <CardDescription>
                  Cards can contain any components
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Input placeholder="Type something..." />
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Input Component Test */}
        <section data-testid="input-section">
          <h2 className="text-2xl font-semibold mb-4">Input Component</h2>
          <div className="space-y-4 max-w-md">
            <Input
              type="text"
              placeholder="Enter your name"
              data-testid="input-text"
            />
            <Input
              type="email"
              placeholder="Enter your email"
              data-testid="input-email"
            />
            <Input
              type="password"
              placeholder="Enter password"
              data-testid="input-password"
            />
            <Input
              type="text"
              placeholder="Disabled input"
              disabled
              data-testid="input-disabled"
            />
          </div>
        </section>
      </div>
    </div>
  )
}
