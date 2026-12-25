import * as THREE from 'three';
import { ARButton } from 'three/addons/webxr/ARButton.js';

export class ARManager
{
    sceneManager = null;
    modelManager = null;
    uiManager = null;
    rebootSystem = null;
    mark = new THREE.Mesh(
        new THREE.RingGeometry( 0.15, 0.2, 32 ).rotateX( - Math.PI / 2 ),
        new THREE.MeshBasicMaterial()
    );
    hitTestSource = null;
    hitTestSourceRequested = false;

    placedModel = null;
    floorLevelY = 0;
    interactionMode = 'none';
    longTouchChecker = null;
    touchStartPosition = new THREE.Vector2();
    lastTouchX = 0;
    surfacePlane = new THREE.Plane( new THREE.Vector3( 0, 1, 0 ), 0 );
    raycaster = new THREE.Raycaster();
    pointerNDC = new THREE.Vector2();
    dragIntersection = new THREE.Vector3();
    userTouchDisplacementXZ = new THREE.Vector3();

    constructor( uiManager, sceneManager, modelManager, rebootSystem )
    {
        this.uiManager = uiManager;
        this.sceneManager = sceneManager;
        this.modelManager = modelManager;
        this.rebootSystem = rebootSystem;
    }

    //Method to initialize fields and scene components that are responsible for AR logic and event handler to start rendering the scene
    init()
    {
        const ARsessionSettings  = 
        {
            requiredFeatures: [ 'hit-test' ],
            optionalFeatures: [ 'dom-overlay' ],
            domOverlay: { root: this.initARoverlay() }
        };

        const ARbutton = document.body.appendChild( ARButton.createButton( this.sceneManager.renderer, ARsessionSettings ) );
        const container = document.getElementById( 'ar-button-container' );

        if ( container )
        {
            container.innerHTML = '';
            container.appendChild( ARbutton );
        } 
        else 
        {
            document.body.appendChild( ARbutton );
        }
        this.uiManager.changeARButtonDesign( ARbutton );

        ARbutton.addEventListener( 'click', () =>
        {
            this.sceneManager.renderer.setAnimationLoop( this.animate.bind( this ) );
        } );
    
        this.mark.matrixAutoUpdate = false;
        this.mark.visible = false;
        this.sceneManager.scene.add( this.mark );
    }

    //Method to initialize touch gesture handlers to the AR overlay container and return it
    initARoverlay()
    {
        const ARoverlay = document.getElementById( 'ar-overlay' );
        const exitButton = document.getElementById( 'exit-ar-button' );

        if ( exitButton )
        {
            exitButton.addEventListener( 'click', () =>
            {
                const currentSession = this.sceneManager.renderer.xr.getSession();
                if ( currentSession )
                {
                    currentSession.end();
                }
            } );
        }

        ARoverlay.addEventListener( 'touchstart', ( event ) =>
        {
            if ( event.target !== ARoverlay )
            {
                return;
            }
            event.preventDefault();
            this.onTouchStart( event );
        }, { passive: false } );
        ARoverlay.addEventListener( 'touchmove', ( event ) =>
        {
            if ( event.target !== ARoverlay )
            {
                return;
            }
            event.preventDefault();
            this.onTouchMove( event );
        }, { passive: false } );
        ARoverlay.addEventListener( 'touchend', this.onTouchEnd.bind( this ), { passive: true } );

        return ARoverlay;
    }

    //Method to check if the user has picked the placed model
    isTouchOnModel( clientX, clientY )
    {
        this.updatePointerNDC( clientX, clientY );
        const xrCamera = this.sceneManager.renderer.xr.getCamera();
        this.raycaster.setFromCamera( this.pointerNDC, xrCamera );

        const rayIntersectionWithModel = this.raycaster.intersectObject( this.placedModel, true );

        if ( rayIntersectionWithModel.length > 0 )
        {
            return true;
        }
        else
        {
            return false;
        }
    }

    //Method to convert screen coordinates to normalized world coordinates
    updatePointerNDC( clientX, clientY )
    {
        this.pointerNDC.x = ( clientX / window.innerWidth ) * 2 - 1;
        this.pointerNDC.y = - ( clientY / window.innerHeight ) * 2 + 1;
    }

    //Method to update position of the selection marker
    updateMarkPosition()
    {
        this.mark.matrixAutoUpdate = true;
        this.mark.rotation.set( 0, 0, 0 );
        this.mark.scale.set( 1.2, 1.2, 1.2 );
        this.mark.position.set(
            this.placedModel.position.x,
            this.floorLevelY + 0.005,
            this.placedModel.position.z
        );
    }

    //Method to handle initial screen touch and activate the movement or rotation mode
    onTouchStart( event )
    {
        //Check if the model has been placed and the user interacts with only one finger at time
        if ( !this.placedModel || event.touches.length !== 1 )
        {
            return;
        }

        this.interactionMode = 'none';

        const touch = event.touches[ 0 ];
        this.touchStartPosition.set( touch.clientX, touch.clientY );
        this.lastTouchX = touch.clientX;

        if ( !this.isTouchOnModel( touch.clientX, touch.clientY ) && !this.mark.visible )
        {
            return;
        }
        
        this.interactionMode = 'rotate';
        this.updateMarkPosition();
        this.mark.visible = true;
        
        if ( this.isTouchOnModel( touch.clientX, touch.clientY ) )
        {
            this.longTouchChecker = setTimeout( () =>
            {
                this.interactionMode = 'drag';
                this.startDraggingModel( touch.clientX, touch.clientY );
            }, 360 );
        }
    }

    //Method to initialize dragging with visual feedback
    startDraggingModel( clientX, clientY )
    {
        this.surfacePlane.set( new THREE.Vector3( 0, 1, 0 ), - this.placedModel.position.y );

        this.updatePointerNDC( clientX, clientY );
        const xrCamera = this.sceneManager.renderer.xr.getCamera();
        this.raycaster.setFromCamera( this.pointerNDC, xrCamera );

        if ( this.raycaster.ray.intersectPlane( this.surfacePlane, this.dragIntersection ) )
        {
            this.userTouchDisplacementXZ.subVectors( this.placedModel.position, this.dragIntersection );
        }
        else
        {
            this.userTouchDisplacementXZ.set( 0, 0, 0 );
        }

        this.placedModel.scale.multiplyScalar( 1.05 );
    }

    //Method to handle finger movement across the screen: drag or rotate the placed model
    onTouchMove( event )
    {
        //Check if the model has been placed and the user interacts with only one finger at time
        if ( !this.placedModel || event.touches.length !== 1 )
        {
            return;
        }

        const touch = event.touches[ 0 ];

        if ( this.interactionMode === 'drag' )
        {
            this.updatePointerNDC( touch.clientX, touch.clientY );
            const xrCamera = this.sceneManager.renderer.xr.getCamera();
            this.raycaster.setFromCamera( this.pointerNDC, xrCamera );

            if ( this.raycaster.ray.intersectPlane( this.surfacePlane, this.dragIntersection ) )
            {
                this.placedModel.position.x = this.dragIntersection.x + this.userTouchDisplacementXZ.x;
                this.placedModel.position.z = this.dragIntersection.z + this.userTouchDisplacementXZ.z;
                this.updateMarkPosition();
            }
        }
        else if ( this.interactionMode === 'rotate' )
        {
            const touchesDistance = Math.hypot( touch.clientX - this.touchStartPosition.x, touch.clientY - this.touchStartPosition.y );

            //Check if the new touch hasn't been caused by the finger trembling
            if ( touchesDistance > 8 )
            {
                clearTimeout( this.longTouchChecker );
                this.longTouchChecker = null;
            }

            const rotationDisplacement = touch.clientX - this.lastTouchX;
            this.placedModel.rotateY( rotationDisplacement * 0.012 );
        }

        this.lastTouchX = touch.clientX;
    }

    //Method to handle last screen touch and diactivate the movement or rotation mode
    onTouchEnd( event )
    {
        if ( !this.placedModel )
        {
            return;
        }

        if ( this.longTouchChecker )
        {
            clearTimeout( this.longTouchChecker );
            this.longTouchChecker = null;
        }

        if ( this.interactionMode === 'drag' )
        {
            this.placedModel.scale.divideScalar( 1.05 );
            this.updateMarkPosition();
        }
        else if ( event.changedTouches.length > 0 )
        {
            const touch = event.changedTouches[ 0 ];
            const touchesDistance = Math.hypot( touch.clientX - this.touchStartPosition.x, touch.clientY - this.touchStartPosition.y );

            //Check if the new touch isn't the rotation touch
            if ( touchesDistance < 8 && !this.isTouchOnModel( touch.clientX, touch.clientY ) )
            {
                this.mark.visible = false;
            }
        }

        this.interactionMode = 'none';
    }

    //Method to place decor item model on the first detected horizontal surface
    placeInitialModel( position, quaternion )
    {
        if ( this.placedModel || !this.modelManager.decorationModel ) 
        { 
            return;
        }

        this.placedModel =  this.modelManager.decorationModel;
        this.placedModel.userData.tag = "model";
        this.placedModel.position.copy( position );
        this.placedModel.quaternion.copy( quaternion );
        this.floorLevelY = position.y;

        if ( this.modelManager.displacement !== 0 )
        {
            this.placedModel.position.y = this.modelManager.displacement;
        }

        if ( this.modelManager.modelScale !== 0 )
        {
            this.placedModel.scale.set( this.modelManager.modelScale, this.modelManager.modelScale, this.modelManager.modelScale );
        }
    
        this.sceneManager.scene.add( this.placedModel );
        this.updateMarkPosition();
        this.mark.visible = true;
        this.uiManager.setUserHint( true );
    }

    //Method to process the hit-test result
    processSessionStartHitTestResult( frame, referenceSpace )
    {
        if ( this.placedModel !== null )
        {
            return;
        }

        const hitTestResults = frame.getHitTestResults( this.hitTestSource );

		if ( hitTestResults.length ) 
        {
			const hit = hitTestResults[ 0 ];

			const newMatrix = new THREE.Matrix4().fromArray( hit.getPose( referenceSpace ).transform.matrix );
			const newPosition = new THREE.Vector3();
			const newQuaternion = new THREE.Quaternion();
			newMatrix.decompose( newPosition, newQuaternion, new THREE.Vector3() );

			const surfaceNormal = new THREE.Vector3( 0, 1, 0 ).applyQuaternion( newQuaternion );

			if ( Math.abs( surfaceNormal.y ) > 0.7)
            {
				this.placeInitialModel( newPosition, newQuaternion );
			}
        }
    }

    //Method to initialize the hit-test source and event handler for the AR session end, call processHitTestResult( frame, referenceSpace ), manage rendering the scene and call this.rebootSystem( false )
    animate( timestamp, frame ) 
    {
	    if ( !frame ) 
        {
            return;
	    }

        const referenceSpace = this.sceneManager.renderer.xr.getReferenceSpace();
		const session = this.sceneManager.renderer.xr.getSession();

		if ( this.hitTestSourceRequested === false )
        {
            this.uiManager.setAROverlayVisible( true );

			session.requestReferenceSpace( 'viewer' ).then( ( referenceSpace ) =>
            {
                session.requestHitTestSource( { space: referenceSpace } ).then( ( source ) =>
                {
				    this.hitTestSource = source;
			    } );
			} );

			session.addEventListener( 'end', () =>
            {
				this.sceneManager.renderer.setAnimationLoop( null );
                this.uiManager.setAROverlayVisible( false );
                this.rebootSystem( false );
			} );

			this.hitTestSourceRequested = true;
		}

		if ( this.hitTestSource ) 
        {
		    this.processSessionStartHitTestResult( frame, referenceSpace );
		}

        this.sceneManager.render();
    }

    //Method to reset fields and scene components' states that are responsible for AR logic to their initial values
    resetModule()
    {
        if ( this.longTouchChecker )
        {
            clearTimeout( this.longTouchChecker );
            this.longTouchChecker = null;
        }

        this.mark.visible = false;
        this.mark.matrixAutoUpdate = false;
        this.mark.position.set( 0, 0, 0 );
        this.mark.rotation.set( 0, 0, 0 );
        this.mark.scale.set( 1, 1, 1 );

        this.hitTestSource = null;
        this.hitTestSourceRequested = false;
        this.placedModel = null;
        this.floorLevelY = 0;
        this.interactionMode = 'none';
        this.uiManager.setUserHint( false );
    }
}