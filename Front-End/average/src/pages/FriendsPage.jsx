import Eyebrow from '../components/Eyebrow'
import { Button } from '../components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../components/ui/card'

function FriendsPage() {
  return (
    <section className="dashboard page-wrap">
      <Eyebrow>Your community</Eyebrow>
      <h1>Friends</h1>
      <p className="hero-copy">Your friends and shared ratings will appear here.</p>
      <Card className="friends-empty-state">
        <CardHeader>
          <CardTitle>No friends yet</CardTitle>
          <CardDescription>Your friend list will show up here.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Friend search and invitations will be available when the friends API is added.</p>
        </CardContent>
        <CardFooter>
          <Button variant="outline" type="button" onClick={() => { window.location.hash = '#/dashboard' }}>
            Back to dashboard
          </Button>
        </CardFooter>
      </Card>
    </section>
  )
}

export default FriendsPage
