export class UIManager
{
    modelManager = null;
    sceneManager = null;
    rebootSystem = null;

    cataloguePage = document.getElementById( 'catalogue-page' );
    catalogueGrid = document.getElementById( 'catalogue-grid' );
    productCardPage = document.getElementById( 'product-card-page' );
    productCardTitle = document.getElementById( 'product-card-title' );
    productCardImage = document.getElementById( 'product-card-image' );

    ARbuttonPlaceholder = document.getElementById( 'ar-button-placeholder' );
    ARbuttonContainer = document.getElementById( 'ar-button-container' );

    messagePage = document.getElementById( 'message-page' );
    errorMessageText = document.getElementById( 'error-message-text' );
    instructionText = document.getElementById( 'instruction-text' );

    arOverlay = document.getElementById( 'ar-overlay' );

    constructor( modelManager, sceneManager, rebootSystem )
    {
        this.modelManager = modelManager;
        this.sceneManager = sceneManager;
        this.rebootSystem = rebootSystem;
    }
 
    //Method to initialize event handlers for user interaction with elements of catalogue, product card and message box interfaces
    init()
    {
        this.catalogueGrid.addEventListener( 'click', ( event ) =>
        {
            const chosenProductCard = event.target.closest( '.product-card' );
            
            if ( chosenProductCard )
            {
                const productName = chosenProductCard.querySelector( '.catalogue-product-title' ).innerText;
                const productArticle = chosenProductCard.dataset.productArticle;
                const productImagePath = chosenProductCard.querySelector( '.catalogue-product-image' ).src;
                
                this.openProductCardPage( productName, productArticle, productImagePath );
            }
        } );

        this.ARbuttonPlaceholder.addEventListener( 'click', () =>
        {
            this.openMessagePage( "Scene components are still loading", "Try again in a few seconds" );
        } );

        document.getElementById( 'close-button' ).addEventListener( 'click', () =>
        {
            this.closeProductCardPage();
        } );

        document.getElementById( 'message-close-button' ).addEventListener( 'click', () =>
        {
            this.closeMessagePage();
        } );
    }

    //Method to switch the catalogue interface to the product card interface, set the product card title, call loadNewModel() and handle reported errors
    async openProductCardPage( productName, productArticle, productImagePath )
    {
        this.cataloguePage.classList.add( "hidden" );
        this.productCardPage.classList.remove( "hidden" );
        this.productCardTitle.innerText = productName;
        this.productCardImage.src = productImagePath;
        this.setARbutton( false );

        try
        {
            const environmentParameter = await this.modelManager.loadNewModel( productArticle );

            if ( environmentParameter )
            {
                await this.sceneManager.loadNewEnvironment( environmentParameter );
                this.setARbutton( true );
            }
        }
        catch ( reportedError )
        {
            this.rebootSystem( true );

            switch ( reportedError.message )
            {
                case "Failed to connect to the server":
                case "Failed to connect to the data base":
                    this.openMessagePage( reportedError.message, "Try again later" );
                    break;

                case "Bad request":
                case "Decor item was not found":
                case "Failed to load decor item model":
                case "Failed to load decor item environment":
                    this.openMessagePage( reportedError.message, "Try reopening the card from the catalogue" );
                    break;
            }
        }
    }

    //Method to change the AR button design and position manually
    changeARButtonDesign( arButton )
    {
        arButton.style.backgroundColor = '#1a3079';
        arButton.style.color = 'white';
        arButton.style.border = 'none';
        arButton.style.borderRadius = '12px';
        arButton.style.fontWeight = '600';
        arButton.style.whiteSpace = 'nowrap';
        arButton.style.display = 'block';
        arButton.style.width = '90%';
        arButton.style.padding = '16px';
        arButton.style.boxSizing = 'border-box';
        arButton.style.position = 'relative';
        arButton.style.margin = '0';
        arButton.style.left = '50%';
        arButton.style.right = 'auto';
        arButton.style.top = 'auto';
        arButton.style.bottom = 'auto';
        arButton.style.transform = 'none';
    }

    //Method to set the AR button on the page when the components are loaded
    setARbutton( componentsLoaded )
    {
        if ( componentsLoaded )
        {
            this.ARbuttonPlaceholder.classList.add( 'hidden' );
            this.ARbuttonContainer.classList.remove( 'hidden' );
        }
        else
        {
            this.ARbuttonContainer.classList.add( 'hidden' );
            this.ARbuttonPlaceholder.classList.remove( 'hidden' );
        }
    }

    //Method to switch the product card interface to the catalogue interface and call rebootSystem( true )
    closeProductCardPage()
    {
        this.productCardPage.classList.add( "hidden" );
        this.cataloguePage.classList.remove( "hidden" );

        this.rebootSystem( true );
    }

    //Method to display message box interface
    openMessagePage( errorMessage, instruction )
    {
        this.errorMessageText.innerText = errorMessage;
        this.instructionText.innerText = instruction;
        this.messagePage.classList.remove( 'hidden' );
    }

    //Method to hide message box interface
    closeMessagePage()
    {
        this.messagePage.classList.add( 'hidden' );
    }

    //Method to display or hide AR overlay
    setAROverlayVisible( ARsessionIsActive )
    {
        if ( ARsessionIsActive )
        {
            this.arOverlay.classList.remove( 'hidden' );
        }
        else
        {
            this.arOverlay.classList.add( 'hidden' );
        }
    }

    //Method to display user hints inside the AR overlay
    setUserHint( isModelPlaced )
    {
        const surfaceScanningHint = document.getElementById( 'ar-hint-scan' );
        const manageModelHint = document.getElementById( 'ar-hint-gestures' );

        if ( surfaceScanningHint && manageModelHint )
        {
            surfaceScanningHint.classList.toggle( 'hidden', isModelPlaced );
            manageModelHint.classList.toggle( 'hidden', !isModelPlaced );
        }
    }
}