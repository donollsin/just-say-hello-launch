import { useState } from "react";
import { Link } from "wouter";
import { Sprout, Leaf, Heart, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import gardenImagePath from "@assets/UBC_Botanical_Gardens.jpeg";
import logoImagePath from "@assets/E047A76D-2722-48A6-AE18-CA741ECA5209_1_105_c.jpeg";

export default function Welcome() {
  const [currentStep, setCurrentStep] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [showUPSModal, setShowUPSModal] = useState(false);

  const steps = [
    {
      title: (
        <>
          <span className="text-3xl">EarthSong "Just Say Hello" Movement</span>
          <br />
          <span className="text-xl font-semibold text-forest mt-2 block">Plant Connection Experience</span>
        </>
      ),
      description: (
        <>
          "Awakening—and reawakening—humanity's conscious relationship with plants and nature."
          <br />
          <br />
          "A movement rooted in attunement, reverence, and the sacred presence of the living world."
          <br />
          <div className="mt-3">
            <span className="block text-base font-bold text-[#12733f]">
              Offered in service by Don Ollsin<br />
              Herbal Elder · M.A. Environmental Education & Communication
            </span>
            <p className="text-base italic mt-4">
              Feeling overwhelmed because the world feels heavy today?{' '}
              <button 
                onClick={() => setShowModal(true)} 
                className="underline text-[#12733f] hover:text-[#12733f]/80"
              >Tap here for why I created this app now!</button>
            </p>
            <div className="mt-4 p-3 bg-sage/10 rounded-lg">
              
              <div className="relative mt-4 mb-4 rounded-3xl overflow-hidden shadow-lg">
                <img 
                  src={gardenImagePath} 
                  alt="Colorful botanical garden with diverse plants and flowers" 
                  className="w-full h-48 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest/30 to-transparent"></div>
                
                <div className="absolute bottom-4 left-4 right-4">
                  <h2 className="text-white font-nature font-bold pt-[0px] pb-[0px] ml-[0px] mr-[0px] text-[31px] mt-[20px] mb-[20px]">"just say hello"</h2>
                </div>
              </div>
              
              <blockquote className="border-l-4 border-sage pl-4 italic text-left mt-4 mb-6">
                <p className="text-base text-leaf/70 leading-relaxed mb-3">"I've known Don for over 40 years, and his dedication to this path has always been steady, sincere, and spirit-led. 
                EarthSong is an invitation to remember the sacredness and healing power of the green world. In a time when so much has been forgotten, Don reminds us—gently and powerfully—to 'Just Say Hello' to the trees, the rocks, the flowers, the devas, and one another. I support this movement because it helps bring people back into right relationship with the living Earth through reverence, presence, and listening. That kind of remembering is soul medicine."</p>
                <footer className="text-forest font-semibold">Rosemary Gladstar, International Herbalist, Founde of United Plants Savers</footer>
              </blockquote>
              
              <div className="mt-4">
                <h4 className="text-forest font-bold mb-2">Guardians of the Green World</h4>
                <p className="text-base text-leaf/80 leading-relaxed">
                  In harmony with{' '}
                  <button 
                    onClick={() => setShowUPSModal(true)}
                    className="underline text-[#12733f] hover:text-[#12733f]/80"
                  >
                    United Plant Savers
                  </button>
                  , EarthSong honors the plants not just as remedies—but as elders, teachers, and kin.
                </p>
              </div>
            </div>
          </div>
        </>
      ),
      content: (
        <div className="text-center space-y-4">
          <div className="prose prose-sm max-w-none text-left space-y-3">
            <h3 className="text-forest text-lg mb-2 text-center font-bold">A Sacred Reminder</h3>
            
            <p className="text-base text-leaf/80 leading-relaxed">
              Plants are beings, not background.<br/>
              Start with one plant. One moment of presence. One simple greeting.
            </p>
            
            <p className="text-base text-leaf/80 leading-relaxed">
              We've forgotten that plants are not a backdrop to our lives—they are living beings, listening and feeling, part of a deeper communion we've drifted from.
            </p>
            
            <p className="text-base text-leaf/80 leading-relaxed">
              Even those of us who love them can forget to speak. To see. To greet.
            </p>
            
            <p className="text-base text-leaf/80 leading-relaxed">As Dorothy MacLean once shared, the trees feel sadness—not only when people harm them, but because we have stopped talking to them. The do not understand why.</p>
            
            

          </div>
        </div>
      ),
    },
    {
      title: "How It Works",
      description: (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="link" className="text-leaf/60 hover:text-leaf p-0 h-auto text-sm underline">
              Lived Cognition by Varela
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-forest font-nature">Lived Cognition by Varela</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 text-sm text-leaf leading-relaxed">
              <p>At its heart, lived cognition means that:</p>
              <p><strong>Knowing is not abstract, detached, or representational. It is felt, lived, and enacted.</strong></p>
              <p><strong>Cognition is not just "in the head." It emerges in the lived body, through ongoing interaction with the environment.</strong></p>
              <ul className="list-disc pl-4 space-y-2">
                <li>We don't just perceive a tree—we bring it forth in relationship with our sensory-motor patterns, memory, and attention.</li>
                <li>We don't just process thoughts—we enact them as part of our embodied and intersubjective being.</li>
              </ul>
              <p>This is sometimes expressed through the mantra:</p>
              <p className="italic font-semibold text-center">"Living is knowing, and knowing is doing."</p>
            </div>
          </DialogContent>
        </Dialog>
      ),
      content: (
        <div className="space-y-6">
          <div className="grid gap-4">
            <div className="p-4 bg-sage/10 rounded-xl">
              <div>
                <h3 className="font-medium text-forest mb-1">Find Your Plant</h3>
                <p className="text-base text-leaf/70">
                  Find one or more plants - indoors, outdoors, let the plants call to you and open your heart to them
                </p>
              </div>
            </div>

            <div className="p-4 bg-sage/10 rounded-xl">
              <div>
                <h3 className="font-medium text-forest mb-1">Heartful Greeting</h3>
                <p className="text-base text-leaf/70">
                  Feel the connection. Take a moment to truly see, appreciate, and connect with each plant
                </p>
              </div>
            </div>

            <div className="p-4 bg-sage/10 rounded-xl">
              <div>
                <h3 className="font-medium text-forest mb-1">Capture & Reflect</h3>
                <p className="text-base text-leaf/70">
                  Take a photo and write about your experience. Dorothy Maclean taught us to capture the plant's message as part of the exchange.
                </p>
                <p className="text-base text-leaf/70 italic font-bold mt-2">
                  "A photo captures a moment, but a reflection deepens a relationship."
                </p>
              </div>
            </div>

            <div className="p-4 bg-sage/10 rounded-xl">
              <div>
                <h3 className="font-medium text-forest mb-1">Gratitude</h3>
                <p className="text-base text-leaf/70">
                  Thank the plant. Maybe make an offering. Ask it if it needs anything
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Ready to Begin?",
      description: "",
      content: (
        <div className="text-center space-y-6">
          <div className="w-40 h-40 rounded-full flex items-center justify-center mx-auto overflow-hidden">
            <img 
              src={logoImagePath} 
              alt="Earthsong Movement Logo" 
              className="w-full h-full object-cover"
            />
          </div>
          
          <div className="space-y-4">
            <blockquote className="border-l-4 border-sage pl-4 italic text-left">
              <p className="text-base text-leaf/70 leading-relaxed mb-3">
                "I've known Don for over 40 years, and his dedication to this path has always been steady, sincere, and spirit-led. EarthSong is an invitation to remember the sacredness and healing power of the green world. In a time when so much has been forgotten, Don reminds us—gently and powerfully—to 'Just Say Hello' to the trees, the rocks, the flowers, the devas, and one another. I support this movement because it helps bring people back into right relationship with the living Earth through reverence, presence, and listening. That kind of remembering is soul medicine."
              </p>
              <footer className="text-forest font-semibold">Rosemary Gladstar</footer>
            </blockquote>

            <p className="text-base text-leaf/70 leading-relaxed">
              Each greeting is a moment of mindfulness, each photo a memory of connection. 
              Start whenever you're ready, and let nature guide your journey.
            </p>
          </div>

          <div className="bg-sage/10 rounded-xl p-4">
            <p className="text-base text-leaf/70 mb-2">
              <strong>The Deva of the Oak</strong>
            </p>
            <p className="text-base text-leaf/70 mb-3 leading-relaxed">
              I once had a waking vision with a 600-year-old Oak, called a Witness Oak. She wasn't just a tree—she was a vast and ancient presence, watching over the land for centuries. She called me to her, she appeared to me and I talked to her and she talked to me.
            </p>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="link" className="text-forest hover:text-forest/80 p-0 h-auto text-base underline">
                  Read the full story →
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-forest font-nature">The Night the Oak Deva Said Goodbye</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 text-sm text-leaf leading-relaxed">
                  <p>
                    It was a snowy night in 1969. My friend Stan and I had just left a powerful healing class, still resonating with the energy of his deer antler dance and Devil's Club salve. Rather than go home, I felt called to visit my oak tree in Beacon Hill Park—a tree I had been attuning to for years. It was the first plant I ever truly listened to.
                  </p>
                  <p>
                    As we walked through the park, snow falling softly through the oaks, we crested a small hill—and there she was. Fallen. My heart leapt into my throat. The great tree lay on the ground, broken.
                  </p>
                  <p>
                    Then I saw it: a soft blue glow at the base where the trunk had snapped. Hovering in the light was a luminous female presence—the Oak Deva. She looked at me, smiled, and spoke:
                  </p>
                  <p className="italic pl-4 border-l-2 border-sage/30">
                    "I called you here to say goodbye. I could not leave without saying goodbye. Thank you for your love and friendship. I am now finished here and ready to move on. Goodbye."
                  </p>
                  <p>
                    I stood in silence, held in wonder and grief. And then she was gone.
                  </p>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      ),
    },
  ];

  const currentStepData = steps[currentStep];

  return (
    <div className="min-h-screen bg-natural">
      <div className="max-w-md mx-auto px-4 py-8">
        <Card className="shadow-lg border-sage/20">
          <CardContent className="p-6">
            {/* Progress indicators */}
            <div className="flex justify-center space-x-2 mb-6">
              {steps.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentStep
                      ? "bg-forest"
                      : index < currentStep
                      ? "bg-sage"
                      : "bg-sage/30"
                  }`}
                />
              ))}
            </div>

            {/* Step content */}
            <div className="mb-8">
              <h1 className="font-nature text-2xl font-bold text-forest mb-2 text-center">
                {currentStepData.title}
              </h1>
              <div className="text-leaf/60 text-center mb-6">
                {currentStepData.description}
              </div>
              {currentStepData.content}
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center">
              <Button
                variant="outline"
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                disabled={currentStep === 0}
                className="border-sage/30"
              >
                Previous
              </Button>

              {currentStep < steps.length - 1 ? (
                <Button
                  onClick={() => setCurrentStep(currentStep + 1)}
                  className="bg-forest hover:bg-forest/90"
                >
                  Next
                </Button>
              ) : (
                <Link href="/challenge">
                  <Button className="bg-forest hover:bg-forest/90">
                    Start Challenge
                  </Button>
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      {/* Modal for stillness message */}
      {showModal && (
        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-forest font-nature">A Message for These Times</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 text-base text-leaf">
              <p>The world feels pretty raw right now. There's a lot of pain surfacing—protests, confusion, fear, people just trying to be heard.</p>

              <p>I've been sitting with that too.</p>

              <p>And what keeps coming to me are the small things. A child saying hello to a dandelion. A tree just standing there, doing what it's always done.</p>

              <p>I remember that six ginkgo trees survived the atomic bomb in Hiroshima. They were right at the center of the blast—and they're still here. Ginkgo has been on this Earth for over 200 million years. It knows how to endure. It knows how to be present.</p>

              <p>That's what EarthSong is about. We're not here to add to the noise. We're here to root into what matters.</p>

              <p>It starts with something really simple: just say hello. Hello to a plant. Hello to your own grief—or your joy. Hello to what's still sacred underneath all this chaos.</p>

              <p>We're not separate from the Earth—we're part of it. And we're remembering how to be in kinship again.</p>

              <p>When the world feels broken, sometimes all we can offer is a thread. A small, steady thread of presence. Of reverence. Of care.</p>

              <p>So if you're feeling tired, or uncertain, or just needing something to hold onto—come sit with us for a moment.</p>

              <p>The Earth is still here. The trees are still listening. The movement has already begun.</p>

              <p><strong>Just say hello.</strong> And begin again.</p>
            </div>
          </DialogContent>
        </Dialog>
      )}
      {/* United Plant Savers Modal */}
      {showUPSModal && (
        <Dialog open={showUPSModal} onOpenChange={setShowUPSModal}>
          <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-forest font-nature">United Plant Savers</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 text-base text-leaf">
              <p>EarthSong is proud to support United Plant Savers, a nonprofit protecting native medicinal plants and their habitats.</p>

              <p>Our values are deeply aligned—we both believe that healing begins by restoring sacred relationship with the Earth. A portion of proceeds from this app and related offerings go directly to support United Plant Savers.</p>

              

              <blockquote className="border-l-4 border-sage pl-4 italic">
                <p>"I've known Don for over 40 years, and his dedication to this path has always been steady, sincere, and spirit-led.</p>
                <p>EarthSong is an invitation to remember the sacredness and healing power of the green world. In a time when so much has been forgotten, Don reminds us—gently and powerfully—to 'Just Say Hello' to the trees, the rocks, the flowers, the devas, and one another.</p>
                <p className="mt-[10px] mb-[10px]">I support this movement because it helps bring people back into right relationship with the living Earth through reverence, presence, and listening. That kind of remembering is soul medicine."</p>
                <footer className="mt-2 font-bold text-[16px]">Rosemary Gladstar Founder  UpS</footer>
              </blockquote>

              
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
