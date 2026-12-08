import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class ModelManager
{
    sceneManager = null;
    decorationModel = null;
    loader = new GLTFLoader();
    modelPath = null;
    displacement = null;
    modelScale = null;

    constructor( sceneManager )
    {
        this.sceneManager = sceneManager;
    }

    //Method to call getModelParameters(), load the new model and call loadNewEnvironment()
    loadNewModel()
    {
        this.getModelParameters();

        this.loader.load( this.modelPath, (gltf) => 
        {
            //Check if this model is still needed
            if( this.modelPath )
            {
                this.decorationModel = gltf.scene; 
            }
        });

        this.sceneManager.loadNewEnvironment();
    }

    //Method to get parameters of the new model and its environment
    getModelParameters()
    {
        this.modelPath = './Models_and_tools/origami_paper_crane_on_string.glb';
        this.displacement = 2;
        this.modelScale = 0.5;
        this.sceneManager.environmentPath = './Models_and_tools/ferndale_studio_01_1k.hdr';
    }

    //Method to create a copy of the new model
    createNewCopy()
    {
        return this.decorationModel.clone();
    }

    //Method to delete the current model and reset its parameters
    resetModule()
    {
        if ( this.decorationModel )
        {
            this.decorationModel.traverse( ( child ) =>
            {
                if ( child.isMesh )
                {
                    child.geometry.dispose();

                    Object.values( child.material ).forEach( ( materialComponent ) =>
                    {
                        //Check for material PBR-maps
                        if ( materialComponent && materialComponent.isTexture )
                        {
                            materialComponent.dispose();
                        }
                    } );

                    child.material.dispose();
                }
            } );

            this.decorationModel = null;
        }

        this.modelPath = null;
        this.displacement = null;
        this.modelScale = null;
    }
}