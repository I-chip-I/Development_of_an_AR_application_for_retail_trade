package Data_base_interaction_modules;

import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.util.Locale;
import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.io.OutputStream;

public class QueryController implements HttpHandler
{
    private QueryService queryService;

    public QueryController( QueryService queryService )
    {
        this.queryService = queryService;
    }

    //Method to extract the query from the received request, build a response and handle related errors
    @Override
    public void handle( HttpExchange exchange ) throws IOException
    {
        //Give the server permission to send data to any website
        exchange.getResponseHeaders().add( "Access-Control-Allow-Origin", "*" );
        //Set the server response format: UTF-8 encoded JSON
        exchange.getResponseHeaders().add( "Content-Type", "application/json; charset=UTF-8" );

        //Get a query from the received request
        String query = exchange.getRequestURI().getQuery();
        String response;
        int statusCode;

        if ( query == null || query.split( "=" ).length < 2 )
        {
            response = "{\"Error\": \"Bad request\"}";
            statusCode = 400;

            respond( exchange, response, statusCode );
            return;
        }

        try
        {
            String article = query.split( "=" )[ 1 ];
            ModelParameters modelParameters = queryService.getModelParameters( article );

            if ( modelParameters == null )
            {
                response = "{\"Error\": \"Decor item was not found\"}";
                statusCode = 404;
            }
            else
            {
                response = String.format(
                    Locale.US,
                    "{\"modelPath\":\"%s\",\"displacement\":%f,\"modelScale\":%f, \"environmentPath\":\"%s\"}",
                    modelParameters.getModelPath(),
                    modelParameters.getDisplacement(),
                    modelParameters.getModelScale(),
                    modelParameters.getEnvironmentPath()
                );
                statusCode = 200;
            }
        }
        catch ( SQLException dataBaseException )
        {
            response = "{\"Error\": \"Failed to connect to the data base\"}";
            statusCode = 500;

            respond( exchange, response, statusCode );
            return; 
        }

        respond( exchange, response, statusCode );
    }

    //Method to create  an output stream to the browser and to send the built response through it
    public void respond( HttpExchange exchange, String response, int statusCode ) throws IOException
    {
        //Convert the response to an array of bytes using the UTF-8 standard
        byte[] bytes = response.getBytes( StandardCharsets.UTF_8 );
        //Send the browser the status code and the length of the response message to prepare
        exchange.sendResponseHeaders( statusCode, bytes.length );

        //Open an output stream to the browser
        try ( OutputStream outputStream = exchange.getResponseBody() )
        {
            //Send the response through the created output stream
            outputStream.write( bytes );
        }
    }
}